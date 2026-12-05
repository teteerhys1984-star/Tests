/**
 * Platform-only additions for Grade 5 English Grammar 1~~5 & 16~~18.
 * The original exam HTML, CSS, questions, rendering, grading and teacher area stay in index.html.
 * This module adds pre-submit review and the approved Google Sheets submission contract.
 */
import { EXAM_ID, TOTAL_MARKS } from "./config"
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./submit"

interface ExamLesson {
  n: number
  name: string
  ref: string
}

interface ExamItem {
  id: string
  kind: "selects" | "mcq" | "fill" | "sentence" | "toggle" | "reorder"
  part?: string
  partTitle?: string
  sentence?: string
  tokens?: string[]
  answers?: string[]
  prompt?: string
  options?: string[]
  answer?: number | string
  before?: string
  after?: string
  lead?: string
  accept?: string[]
  list?: boolean
  given?: string
  label?: string
  words?: Array<[string, boolean]>
  marks: number
}

interface ExamQuestion {
  n: number
  type: string
  badge: string
  lessons: string[]
  marks: number
  intro: string
  ar: string
  items: ExamItem[]
}

interface GradedItem {
  id: string
  marks: number
  earned: number
  status: "ok" | "part" | "bad" | "skip"
  student: string
  correct: string
}

interface GradedQuestion {
  n: number
  type: string
  marks: number
  earned: number
  status: "ok" | "part" | "bad" | "skip"
  items: GradedItem[]
}

interface GradeAllResult {
  total: number
  earned: number
  questions: GradedQuestion[]
}

interface ExamStore {
  name: string
  answers: Record<string, string>
  current: number
  state: "start" | "exam" | "review" | "done"
  startAt: string | null
  attemptId?: string
  submitAt?: string
}

interface AttemptMeta {
  attemptId: string
  name: string
  startAt: string
  submitAt: string
  elapsedSec: number
}

interface ExamSource {
  EXAM_ID: string
  LESSONS: Record<string, ExamLesson>
  QUESTIONS: ExamQuestion[]
  getStore(): ExamStore
  gradeAll(): GradeAllResult
  itemAnswered(it: ExamItem, val: unknown): boolean
  itemPromptShort(it: ExamItem): string
  stripHtml(s: string): string
  buildReportText(g: GradeAllResult): string
  goToQuestion(index: number): void
  openReview(): void
  finalizeSubmission(): void
}

interface ExamPlatform {
  newAttemptId(): string
  renderReview(): void
  onSubmitted(meta: AttemptMeta, result: GradeAllResult, reportText: string): void
  resendLast(): void
  paintSendStatus(): void
}

declare global {
  interface Window {
    ExamSource?: ExamSource
    ExamPlatform?: ExamPlatform
  }
}

const LAST_PAYLOAD_KEY = `last:${EXAM_ID}`

const ORDERED_LESSON_KEYS = ["L1", "L2", "L3", "L4", "L5", "L16", "L17", "L18"] as const

let outbox: SubmissionPayload | null = null
let sending: SubmissionPayload | null = null
let sendStatus: SendStatus = "idle"

const esc = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

function readLastPayload(): SubmissionPayload | null {
  try {
    const raw = localStorage.getItem(LAST_PAYLOAD_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    return typeof value === "object" && value !== null ? (value as SubmissionPayload) : null
  } catch {
    return null
  }
}

function saveLastPayload(payload: SubmissionPayload): void {
  try {
    localStorage.setItem(LAST_PAYLOAD_KEY, JSON.stringify(payload))
  } catch {
    // Pending storage and manual resend remain available when possible.
  }
}

function paintSendStatus(): void {
  const el = document.getElementById("send-status")
  if (!el) return
  el.className = `send-status ${sendStatus}`
  if (sendStatus === "sending") el.textContent = "Sending result to the teacher…"
  else if (sendStatus === "success") el.textContent = "Result sent to the teacher."
  else if (sendStatus === "failed")
    el.textContent = "Saved on this device. It will retry automatically when the exam is opened; you can also resend now."
  else el.textContent = ""
}

function sendResult(payload: SubmissionPayload): void {
  if (sending === payload) return
  sending = payload
  sendStatus = "sending"
  paintSendStatus()
  void sendWithRetry(payload).then((ok) => {
    if (sending === payload) sending = null
    if (outbox === payload) {
      sendStatus = ok ? "success" : "failed"
      paintSendStatus()
    }
  })
}

function studentAnswerPreview(source: ExamSource, it: ExamItem): string {
  const raw = source.getStore().answers[it.id]
  if (!source.itemAnswered(it, raw)) {
    if (raw === undefined || raw === null || String(raw).trim() === "") return ""
    if (it.kind === "selects") {
      const parts = String(raw).split("|")
      if (parts.every((p) => !p)) return ""
      return (it.tokens ?? []).map((t, i) => `${t} → ${parts[i] || "—"}`).join(" · ")
    }
    if (it.kind === "toggle") {
      try {
        const obj = JSON.parse(String(raw)) as Record<string, string>
        const entries = (it.words ?? [])
          .filter(([w]) => obj[w] !== undefined)
          .map(([w]) => `${w}: ${obj[w] === "noun" ? "Noun" : "Not a noun"}`)
        return entries.join(" · ")
      } catch {
        return ""
      }
    }
    if (it.kind === "reorder") {
      return String(raw).trim()
    }
  }
  if (it.kind === "mcq") {
    const idx = Number.parseInt(String(raw), 10)
    const opt = it.options?.[idx]
    return Number.isInteger(idx) && opt ? `${String.fromCharCode(65 + idx)} — ${opt}` : ""
  }
  if (it.kind === "selects") {
    const parts = String(raw ?? "").split("|")
    return (it.tokens ?? []).map((t, i) => `${t} → ${parts[i] || "—"}`).join(" · ")
  }
  if (it.kind === "toggle") {
    try {
      const obj = JSON.parse(String(raw ?? "{}")) as Record<string, string>
      return (it.words ?? [])
        .map(([w]) => `${w}: ${obj[w] === "noun" ? "Noun" : obj[w] === "not" ? "Not a noun" : "—"}`)
        .join(" · ")
    } catch {
      return ""
    }
  }
  return String(raw ?? "").trim()
}

function renderReview(): void {
  const source = window.ExamSource
  const shell = document.getElementById("review-shell")
  if (!source || !shell) return

  const store = source.getStore()
  const totalQ = source.QUESTIONS.length
  const answeredQ = source.QUESTIONS.filter((q) =>
    q.items.every((it) => source.itemAnswered(it, store.answers[it.id])),
  ).length
  const unansweredQ = totalQ - answeredQ

  const cards = source.QUESTIONS
    .map((q, index) => {
      const done = q.items.every((it) => source.itemAnswered(it, store.answers[it.id]))
      const rows = q.items
        .map((it) => {
          const prompt = source.stripHtml(source.itemPromptShort(it))
          const ans = studentAnswerPreview(source, it)
          const complete = source.itemAnswered(it, store.answers[it.id])
          return `<div class="rev-row">
            <div class="rev-prompt">${esc(prompt)}</div>
            <div class="rev-val ${complete ? "" : "empty"}">${
              ans ? esc(ans) : "— unanswered —"
            }${!complete && ans ? " (incomplete)" : ""}</div>
          </div>`
        })
        .join("")
      return `<div class="card rev-card">
        <div class="qhead" style="margin-bottom:10px">
          <span class="qnum">Question ${q.n}</span>
          <span class="badge ${esc(q.badge)}">${esc(q.type)}</span>
          <span class="badge ${done ? "b-teal" : "b-amber"}">${done ? "Answered" : "Incomplete"}</span>
          <span class="qmarks">${q.marks} marks</span>
          <button class="btn btn-ghost btn-sm rev-edit" type="button" data-q="${index}">Edit</button>
        </div>
        <div class="rev-items">${rows}</div>
      </div>`
    })
    .join("")

  shell.innerHTML = `<div class="card rev-hero">
      <div>
        <h2 style="font-size:21px;margin-bottom:4px">Review Your Answers Before Submitting</h2>
        <p style="color:var(--muted);font-size:14px">Check every question below. Correct answers and explanations appear only after final submission.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <span class="badge b-teal">${answeredQ} / ${totalQ} answered</span>
        <span class="badge ${unansweredQ ? "b-amber" : "b-blue"}">${unansweredQ} incomplete</span>
      </div>
    </div>
    <div class="rev-list">${cards}</div>
    <div class="navrow" style="background:var(--surface);padding:16px 20px;border:1px solid var(--border);border-radius:var(--r);box-shadow:var(--shadow)">
      <button class="btn btn-ghost" id="btn-rev-back" type="button">← Back to Questions</button>
      <div class="spacer"></div>
      <button class="btn btn-primary submit-ar" id="btn-rev-confirm" type="button" dir="rtl" lang="ar">تأكيد تسليم الاختبار</button>
    </div>`

  shell.querySelectorAll<HTMLButtonElement>(".rev-edit").forEach((btn) => {
    btn.addEventListener("click", () => source.goToQuestion(Number(btn.dataset.q)))
  })
  document.getElementById("btn-rev-back")?.addEventListener("click", () => source.goToQuestion(store.current))
  document.getElementById("btn-rev-confirm")?.addEventListener("click", () => source.finalizeSubmission())
}

function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز"
  if (percentage >= 85) return "جيد جداً"
  if (percentage >= 75) return "جيد"
  if (percentage >= 65) return "مقبول"
  if (percentage >= 50) return "ضعيف"
  return "يحتاج إلى دعم"
}

function statusArabic(status: GradedItem["status"]): string {
  if (status === "ok") return "إجابة صحيحة"
  if (status === "part") return "إجابة صحيحة جزئياً"
  if (status === "skip") return "لم يُجب"
  return "إجابة خاطئة"
}

function lessonTitle(source: ExamSource, key: string): string {
  const L = source.LESSONS[key]
  return L ? `Lesson ${L.n} — ${L.name}` : key
}

function makeDetails(source: ExamSource, result: GradeAllResult): SubmissionPayload["details"] {
  return source.QUESTIONS.flatMap((q, qi) => {
    const qr = result.questions[qi]
    const lessonStr = q.lessons.map((k) => lessonTitle(source, k)).join(" + ")
    return q.items.map((it, ii) => {
      const ir = qr.items[ii]
      const label = it.part
        ? `Part ${it.part.toUpperCase()} (${ii + 1})`
        : q.items.length > 1
          ? `Item ${ii + 1}`
          : "Item 1"
      return {
        q: q.n,
        qTitle: q.type,
        lessons: lessonStr,
        label,
        status: statusArabic(ir.status),
        awarded: ir.earned,
        marks: it.marks,
        studentAnswer: ir.status === "skip" ? "" : source.stripHtml(ir.student),
        correctAnswer: source.stripHtml(ir.correct),
      }
    })
  })
}

function makeLessons(source: ExamSource, result: GradeAllResult): SubmissionPayload["lessons"] {
  return ORDERED_LESSON_KEYS.map((key) => {
    let awarded = 0
    let max = 0
    source.QUESTIONS.forEach((q, qi) => {
      if (!q.lessons.includes(key)) return
      awarded += result.questions[qi].earned
      max += q.marks
    })
    return {
      title: lessonTitle(source, key),
      awarded,
      max,
    }
  })
}

function onSubmitted(meta: AttemptMeta, result: GradeAllResult, reportText: string): void {
  const source = window.ExamSource
  if (!source) return

  const details = makeDetails(source, result)
  const percentage = Math.round((result.earned / TOTAL_MARKS) * 100)
  const fullQuestions = result.questions.filter((q) => q.earned >= q.marks).length
  const partialQuestions = result.questions.filter((q) => q.earned > 0 && q.earned < q.marks).length
  const wrongQuestions = result.questions.filter((q) => q.earned === 0).length
  const countStatus = (st: string) => details.filter((d) => d.status === st).length

  const payload = buildPayload({
    attemptId: meta.attemptId,
    studentName: meta.name,
    startAt: meta.startAt,
    submitAt: meta.submitAt,
    elapsedSec: meta.elapsedSec,
    summary: {
      total: result.earned,
      max: TOTAL_MARKS,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: countStatus("إجابة صحيحة"),
      partialSubparts: countStatus("إجابة صحيحة جزئياً"),
      wrongSubparts: countStatus("إجابة خاطئة"),
      unansweredSubparts: countStatus("لم يُجب"),
    },
    lessons: makeLessons(source, result),
    details,
    reportText,
  })

  outbox = payload
  saveLastPayload(payload)
  sendResult(payload)
}

function resendLast(): void {
  if (!outbox) outbox = readLastPayload()
  if (outbox) sendResult(outbox)
}

const source = window.ExamSource
if (source) {
  outbox = readLastPayload()
  window.ExamPlatform = {
    newAttemptId,
    renderReview,
    onSubmitted,
    resendLast,
    paintSendStatus,
  }
  void retryPending()
  if (source.getStore().state === "review") {
    renderReview()
  } else if (source.getStore().state === "done") {
    paintSendStatus()
  }
}
