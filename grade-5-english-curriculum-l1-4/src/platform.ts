/**
 * Platform-only additions for Grade 5 English L1-4.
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

type JsonObject = Record<string, unknown>

interface ExamQuestion {
  id: number
  skill: string
  type: string
  marks: number
  lesson: string
  stem?: string
  instr?: string
  wrong?: string
  options?: string[]
  answer?: number
  items?: Array<{ p: string; a: string }>
  parts?: Array<{
    type: string
    q: string
    options?: string[]
    answer?: number
    a?: string
  }>
  answers?: string[]
  lines?: Array<{ who: string; html: string; gaps: number[] }>
}

interface ExamPart {
  label?: string | null
  given: string
  expected: string
  ok: boolean
  m: number
}

interface ExamQuestionResult {
  q: ExamQuestion
  parts: ExamPart[]
  awarded: number
  max: number
  answered: boolean
}

interface GradeAllResult {
  perQ: ExamQuestionResult[]
  score: number
  correct: number
  incorrect: number
  unanswered: number
  pct: number
}

interface ExamAttempt {
  attemptId: string
  startAt: string
  submitAt: string
  elapsedSec: number
  name: string
  score: number
  max: number
  pct: number
  correct: number
  incorrect: number
  unanswered: number
}

interface ExamState {
  name: string
  answers: Record<string, JsonObject>
  current: number
  submitted: boolean
  startAt: string | null
}

interface VocabItem {
  ar: string
  ans: string
}

interface ExamSource {
  EXAM_ID: string
  MAXMARK: number
  QUESTIONS: ExamQuestion[]
  VOCAB: VocabItem[]
  PASSAGE: string[]
  getState(): ExamState
  getAttempts(): ExamAttempt[]
  gradeAll(): GradeAllResult
  questionAnswered(q: ExamQuestion): boolean
  buildReportText(result: GradeAllResult): string
  finalizeSubmission(): void
  goToQuestion(index: number): void
  route(): void
}

interface ExamPlatform {
  newAttemptId(): string
  renderReview(): void
  onSubmitted(attempt: ExamAttempt, result: GradeAllResult, reportText: string): void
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
const LESSON_TITLES = [
  "Lesson 1 · At School",
  "Lesson 2 · Family",
  "Lesson 3 · Daily Routines",
  "Lesson 4 · The Five Senses",
] as const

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
    // The pending queue and manual resend still work when possible.
  }
}

function paintSendStatus(): void {
  const el = document.getElementById("sendStatus")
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

function answerRows(source: ExamSource, q: ExamQuestion): Array<[string, string]> {
  const answers = source.getState().answers[`q${q.id}`] ?? {}
  const value = (key: string): string => String(answers[key] ?? "")
  const rows: Array<[string, string]> = []

  if (q.type === "vocab") {
    source.VOCAB.forEach((item, index) => rows.push([item.ar, value(`v${index}`)]))
  } else if (q.type === "mcq") {
    const selected = answers.sel
    const answer = typeof selected === "number" && q.options?.[selected] ? q.options[selected] : ""
    rows.push([q.stem ?? q.skill, answer])
  } else if (q.type === "text" || q.type === "reorder") {
    rows.push([q.stem ?? q.instr ?? q.skill, value("txt")])
  } else if (q.type === "match") {
    q.items?.forEach((item, index) => rows.push([item.p, value(`m${index}`)]))
  } else if (q.type === "fill") {
    q.items?.forEach((item, index) => rows.push([item.p, value(`f${index}`)]))
  } else if (q.type === "tf") {
    q.items?.forEach((item, index) => {
      const selected = value(`t${index}`)
      rows.push([item.p, selected === "T" ? "True" : selected === "F" ? "False" : ""])
    })
  } else if (q.type === "dialogue") {
    q.answers?.forEach((_, index) => rows.push([`Gap ${index + 1}`, value(`d${index}`)]))
  } else if (q.type === "reading") {
    q.parts?.forEach((part, index) => {
      const selected = answers[`r${index}`]
      let answer = ""
      if (part.type === "mcq" && typeof selected === "number" && part.options?.[selected])
        answer = part.options[selected]
      else if (part.type === "tf") answer = selected === "T" ? "True" : selected === "F" ? "False" : ""
      else answer = String(selected ?? "")
      rows.push([part.q, answer])
    })
  }

  return rows.length ? rows : [[q.skill, ""]]
}

function renderReview(): void {
  const source = window.ExamSource
  const shell = document.getElementById("reviewShell")
  if (!source || !shell) return

  const state = source.getState()
  const answered = source.QUESTIONS.filter(source.questionAnswered).length
  const unanswered = source.QUESTIONS.length - answered

  const cards = source.QUESTIONS
    .map((q, index) => {
      const isAnswered = source.questionAnswered(q)
      const rows = answerRows(source, q)
        .map(
          ([prompt, answer]) =>
            `<div class="review-answer"><div class="prompt">${esc(prompt)}</div><div class="value ${
              answer.trim() ? "" : "empty"
            }">${answer.trim() ? esc(answer) : "— not answered —"}</div></div>`,
        )
        .join("")
      return `<article class="review-q">
        <div class="review-q-head">
          <span class="chip ${isAnswered ? "chip-teal" : "chip-amber"}">Q${q.id}</span>
          <h3>${esc(q.skill)}</h3>
          <span class="rev-sc">${q.marks} ${q.marks === 1 ? "mark" : "marks"}</span>
          <button class="btn btn-ghost btn-sm review-edit" type="button" data-q="${index}">Edit</button>
        </div>
        <div class="review-answers">${rows}</div>
      </article>`
    })
    .join("")

  shell.innerHTML = `<div class="review-head">
      <div>
        <h2>Review your answers</h2>
        <p>Check every answer before final submission. Correct answers and explanations stay hidden until you submit.</p>
      </div>
      <div class="review-chips">
        <span class="chip chip-teal">${answered} answered</span>
        <span class="chip ${unanswered ? "chip-amber" : "chip-blue"}">${unanswered} unanswered</span>
        <span class="chip chip-blue">${state.name}</span>
      </div>
    </div>
    <div class="review-list">${cards}</div>
    <div class="review-actions">
      <button class="btn btn-ghost" id="reviewBack" type="button">Back to exam</button>
      <div class="right">
        <button class="btn btn-primary" id="reviewSubmit" type="button">Confirm &amp; submit</button>
      </div>
    </div>`

  shell.querySelectorAll<HTMLButtonElement>(".review-edit").forEach((button) => {
    button.addEventListener("click", () => source.goToQuestion(Number(button.dataset.q)))
  })
  document.getElementById("reviewBack")?.addEventListener("click", () => source.goToQuestion(state.current))
  document.getElementById("reviewSubmit")?.addEventListener("click", () => source.finalizeSubmission())
}

function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز"
  if (percentage >= 85) return "جيد جداً"
  if (percentage >= 75) return "جيد"
  if (percentage >= 65) return "مقبول"
  if (percentage >= 50) return "ضعيف"
  return "يحتاج إلى دعم"
}

function partMarks(q: ExamQuestion): number {
  if (q.type === "mcq") return q.marks
  if (q.type === "text" || q.type === "reorder") return 2
  return 1
}

function statusFor(part: ExamPart, marks: number): string {
  const given = String(part.given ?? "").trim()
  const awarded = Number(part.m) || 0
  if (!given) return "لم يُجب"
  if (awarded >= marks) return "إجابة صحيحة"
  if (awarded > 0) return "إجابة صحيحة جزئياً"
  return "إجابة خاطئة"
}

function coveredLessons(q: ExamQuestion): number[] {
  if (q.id === 1 || q.id === 13 || /Lessons 1–4/.test(q.lesson)) return [0, 1, 2, 3]
  const match = /Lesson\s+([1-4])/.exec(q.lesson)
  return match ? [Number(match[1]) - 1] : []
}

function makeDetails(result: GradeAllResult): SubmissionPayload["details"] {
  return result.perQ.flatMap((row) =>
    row.parts.map((part, index) => {
      const marks = partMarks(row.q)
      return {
        q: row.q.id,
        qTitle: row.q.skill,
        lessons: row.q.lesson,
        label: part.label || `Part ${index + 1}`,
        status: statusFor(part, marks),
        awarded: Number(part.m) || 0,
        marks,
        studentAnswer: String(part.given ?? ""),
        correctAnswer: String(part.expected ?? ""),
      }
    }),
  )
}

function makeLessons(result: GradeAllResult): SubmissionPayload["lessons"] {
  return LESSON_TITLES.map((title, lessonIndex) => {
    let awarded = 0
    let max = 0
    for (const row of result.perQ) {
      if (!coveredLessons(row.q).includes(lessonIndex)) continue
      awarded += row.awarded
      max += row.max
    }
    return { title, awarded, max }
  })
}

function onSubmitted(attempt: ExamAttempt, result: GradeAllResult, reportText: string): void {
  const details = makeDetails(result)
  const fullQuestions = result.perQ.filter((row) => row.awarded === row.max).length
  const partialQuestions = result.perQ.filter((row) => row.awarded > 0 && row.awarded < row.max).length
  const wrongQuestions = result.perQ.filter((row) => row.awarded === 0).length
  const countStatus = (status: string) => details.filter((detail) => detail.status === status).length

  const payload = buildPayload({
    attemptId: attempt.attemptId,
    studentName: attempt.name,
    startAt: attempt.startAt,
    submitAt: attempt.submitAt,
    elapsedSec: attempt.elapsedSec,
    summary: {
      total: result.score,
      max: TOTAL_MARKS,
      percentage: result.pct,
      gradeLabel: gradeLabel(result.pct),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: countStatus("إجابة صحيحة"),
      partialSubparts: countStatus("إجابة صحيحة جزئياً"),
      wrongSubparts: countStatus("إجابة خاطئة"),
      unansweredSubparts: countStatus("لم يُجب"),
    },
    lessons: makeLessons(result),
    details,
    reportText,
  })

  outbox = payload
  saveLastPayload(payload)
  sendResult(payload)
}

function resendLast(): void {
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
  // Re-route once after the module is ready, including direct #review/#results links.
  source.route()
}
