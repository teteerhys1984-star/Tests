import { useMemo, useState } from 'react'
import { ClockK, CorrectAnswer, StudentAnswer } from '../components/AnswerDisplay'
import { QuestionDiagram, diagramHtmlForPrint } from '../components/Diagrams'
import { TEACHER_PASSWORD } from '../config'
import {
  ALL_PARTS,
  AUTO_MAX,
  EXAM_META,
  MANUAL_MAX,
  QUESTIONS,
  TOTAL_MARKS,
  partById,
  partLetter,
  qMarks,
  type ExamPart,
} from '../data/questions'
import {
  computeResult,
  correctAnswerPlain,
  downloadReport,
  formatClockParts,
  marksWordAr,
  runSelfChecks,
  studentAnswerPlain,
  type Attempt,
  type ManualScoresMap,
} from '../lib/engine'
import { K, Rich, fmtHtml, katexIslandHtml } from '../lib/tex'

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function typeLabel(p: ExamPart): string {
  return {
    mcq: 'اختيار من متعدد',
    tf: 'صواب / خطأ',
    num: 'إجابة رقمية',
    select: 'اختيار / مطابقة',
    text: 'إجابة نصية — مراجعة يدوية',
  }[p.type]
}

function printDoc(title: string, bodyHtml: string): void {
  const root = document.getElementById('print-root')
  if (!root) return
  root.innerHTML =
    '<div style="border-bottom:2px solid #123c6d;padding-bottom:8px;margin-bottom:14px">' +
    `<h1 style="margin:0;color:#0c2a4e">${title}</h1>` +
    `<p style="margin:4px 0 0;font-size:11px">الفيزياء — الصف الثامن | الوحدة الأولى: الحركة والقوى | الدرس الأول (ص 55–62) والدرس الثاني (ص 63–70) | إعداد: ${EXAM_META.author} — ${EXAM_META.phone}</p>` +
    '</div>' +
    bodyHtml
  window.print()
}

function buildQuestionsPrintHtml(withSolutions: boolean): string {
  let html = ''
  QUESTIONS.forEach((q, qi) => {
    const qm = qMarks(q)
    html +=
      `<div class="print-block"><h2>السؤال ${katexIslandHtml(String(qi + 1))} — ${escapeHtml(q.topic)} [${katexIslandHtml(String(qm))} ${marksWordAr(qm)}]</h2>` +
      `<p>${fmtHtml(q.intro)}</p>`
    if (q.diagram) {
      html += `<div style="max-width:480px">${diagramHtmlForPrint(q.diagram)}</div>`
    }
    q.parts.forEach((p) => {
      html += `<p><b>${partLetter(q, p)})</b> ${fmtHtml(p.text)} <i style="color:#666">(${katexIslandHtml(String(p.marks))} ${marksWordAr(p.marks)})</i></p>`
      if (p.type === 'mcq') {
        html +=
          '<p style="margin-right:18px">' +
          p.options.map((o) => `<b>${o.c}</b>) ${fmtHtml(o.t)}`).join(' &nbsp;•&nbsp; ') +
          '</p>'
      }
      if (withSolutions) {
        html +=
          '<div style="background:#f0f7f7;border-right:3px solid #0e7c86;padding:6px 10px;margin:6px 18px 6px 0">' +
          `<p style="margin:0"><b>المفتاح:</b> ${escapeHtml(correctAnswerPlain(p))}</p>` +
          p.solution.map((s) => `<p style="margin:2px 0">${fmtHtml(s)}</p>`).join('')
        if (p.type === 'text' && p.rubric.length) {
          html += `<p style="margin:2px 0;color:#8a5a00"><b>السلم:</b> ${p.rubric.map(fmtHtml).join(' · ')}</p>`
        }
        html += '</div>'
      } else {
        html +=
          '<p style="color:#999;margin-right:18px">................................................................................</p>'
      }
    })
    if (withSolutions) {
      html += `<p style="font-size:10px;color:#666">المراجع: ${q.refs.map(escapeHtml).join(' · ')}</p>`
    }
    html += '</div>'
  })
  return html
}

function buildAttemptPrintHtml(a: Attempt): string {
  const r = computeResult(a.answers, a.manual)
  let html =
    `<div class="print-block"><p><b>الطالب:</b> ${escapeHtml(a.name)}` +
    ` | <b>الزمن:</b> ${formatClockParts(a.timeTaken ?? 0)}` +
    ` | <b>الإجمالي:</b> ${r.knownEarned} / ${TOTAL_MARKS} (${r.totalPct}%)` +
    ` | <b>الآلي:</b> ${r.autoScore} / ${AUTO_MAX}` +
    ` | <b>اليدوي:</b> ${r.manualGiven} / ${MANUAL_MAX}${r.manualPending > 0 ? ` (متبقٍ ${r.manualPending})` : ''}` +
    ` | <b>صحيحة:</b> ${r.correct} <b>خاطئة:</b> ${r.wrong} <b>غير مجابة:</b> ${r.skipped}</p></div>`
  QUESTIONS.forEach((q, qi) => {
    html += `<div class="print-block"><h2>السؤال ${qi + 1} — ${escapeHtml(q.topic)}</h2>`
    q.parts.forEach((p) => {
      const g = r.perPart[p.id]
      html +=
        `<p><b>${partLetter(q, p)})</b> ${fmtHtml(p.text)}</p>` +
        `<p style="margin-right:18px"><b>إجابة الطالب:</b> ${escapeHtml(studentAnswerPlain(p, a.answers))}<br>` +
        `<b>المفتاح:</b> ${escapeHtml(correctAnswerPlain(p))} — <b>العلامة:</b> ${
          p.manual ? (g.earned !== null ? g.earned : 'بانتظار المراجعة') : (g.earned ?? 0)
        } / ${p.marks}</p>`
    })
    html += '</div>'
  })
  return html
}

export function TeacherGate({
  onSuccess,
  onBack,
}: {
  onSuccess: () => void
  onBack: () => void
}) {
  const [pass, setPass] = useState('')
  const [err, setErr] = useState(false)

  const tryLogin = () => {
    if (pass === TEACHER_PASSWORD) {
      setErr(false)
      onSuccess()
    } else {
      setErr(true)
    }
  }

  return (
    <section id="view-gate" className="view-anim">
      <div className="max-w-md mx-auto px-4 pt-14 pb-6">
        <div className="card p-7">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-11 h-11 rounded-xl bg-[var(--navy)] flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2.5" stroke="#fff" strokeWidth="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#7fd0d8" strokeWidth="2" />
                <circle cx="12" cy="15.5" r="1.6" fill="#fff" />
              </svg>
            </span>
            <div>
              <h2 className="font-black text-[var(--navy-deep)] text-lg leading-tight">
                منطقة المعلم
              </h2>
              <p className="text-[0.78rem] text-[var(--ink-3)]">
                مفاتيح الإجابة والحلول وتقييم المحاولات
              </p>
            </div>
          </div>

          <label className="block font-bold text-[0.9rem] mb-1.5" htmlFor="inp-pass">
            كلمة المرور
          </label>
          <input
            id="inp-pass"
            type="password"
            className="field-input"
            dir="ltr"
            value={pass}
            onChange={(e) => {
              setPass(e.target.value)
              if (err) setErr(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') tryLogin()
            }}
            placeholder="••••••••"
            autoFocus
          />
          {err && (
            <p
              id="pass-err"
              className="text-[var(--red)] text-[0.82rem] font-semibold mt-1.5"
              role="alert"
            >
              كلمة المرور غير صحيحة.
            </p>
          )}
          <button
            id="btn-gate"
            type="button"
            className="btn btn-primary w-full mt-4"
            onClick={tryLogin}
          >
            دخول
          </button>
          <button
            id="btn-gate-back"
            type="button"
            className="btn btn-ghost w-full mt-2"
            onClick={onBack}
          >
            العودة لواجهة الطالب
          </button>
          <p className="text-[0.72rem] text-[var(--ink-3)] leading-relaxed mt-4 border-t border-dashed border-[var(--line)] pt-3">
            تنبيه تقني: بما أن هذا تطبيق ويب مستقل يعمل دون خادم، فكلمة المرور حاجز واجهة فقط وليست
            حماية خادمية أو تشفيراً حقيقياً.
          </p>
        </div>
      </div>
    </section>
  )
}

interface TeacherDashboardProps {
  history: Attempt[]
  onSaveManual: (attemptId: string, manual: ManualScoresMap) => void
  onClearHistory: () => void
  onLogout: () => void
}

type TeacherTab = 'questions' | 'attempts' | 'checks'

export function TeacherDashboard({
  history,
  onSaveManual,
  onClearHistory,
  onLogout,
}: TeacherDashboardProps) {
  const [tab, setTab] = useState<TeacherTab>('questions')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draftManual, setDraftManual] = useState<Record<string, string>>({})

  const checks = useMemo(() => runSelfChecks(), [])
  const passedChecks = checks.filter((c) => c.pass).length

  const selectedAttempt = selectedId ? history.find((a) => a.id === selectedId) ?? null : null

  const openDetail = (a: Attempt) => {
    setSelectedId(a.id)
    const draft: Record<string, string> = {}
    for (const p of ALL_PARTS) {
      if (p.manual) {
        const val = a.manual?.[p.id]
        draft[p.id] = val != null ? String(val) : ''
      }
    }
    setDraftManual(draft)
  }

  const handleSaveManual = () => {
    if (!selectedAttempt) return
    const cleaned: ManualScoresMap = {}
    for (const [pid, raw] of Object.entries(draftManual)) {
      if (raw.trim() === '') continue
      const p = partById(pid)
      if (!p) continue
      let v = parseFloat(raw)
      if (!Number.isFinite(v)) v = 0
      v = Math.max(0, Math.min(p.marks, Math.round(v * 2) / 2))
      cleaned[pid] = v
    }
    onSaveManual(selectedAttempt.id, cleaned)
  }

  return (
    <section id="view-teacher" className="view-anim">
      <div className="max-w-5xl mx-auto px-4 pt-7 pb-4">
        <div className="flex items-center gap-3 flex-wrap mb-5">
          <div>
            <h2 className="font-black text-[var(--navy-deep)] text-xl">
              منطقة المعلم — اختبار الحركة والقوى
            </h2>
            <p className="text-[0.8rem] text-[var(--ink-3)]">
              الأسئلة العشرة، مفاتيح الإجابة، الحلول التفصيلية، ومراجعة محاولات الطلاب المحفوظة
              محلياً.
            </p>
          </div>
          <div className="ms-auto flex gap-2 flex-wrap">
            <button
              id="btn-print-q"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                printDoc('ورقة الأسئلة — اختبار الحركة والقوى', buildQuestionsPrintHtml(false))
              }
            >
              طباعة الأسئلة
            </button>
            <button
              id="btn-print-s"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                printDoc(
                  'الأسئلة والحلول النموذجية — اختبار الحركة والقوى',
                  buildQuestionsPrintHtml(true),
                )
              }
            >
              طباعة الحلول
            </button>
            <button
              id="btn-logout"
              type="button"
              className="btn btn-ghost btn-sm btn-danger-text"
              onClick={onLogout}
            >
              خروج
            </button>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'questions'}
            className={`tab-btn${tab === 'questions' ? ' active' : ''}`}
            onClick={() => setTab('questions')}
          >
            الأسئلة والحلول
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'attempts'}
            className={`tab-btn${tab === 'attempts' ? ' active' : ''}`}
            onClick={() => setTab('attempts')}
          >
            محاولات الطلاب ({history.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'checks'}
            className={`tab-btn${tab === 'checks' ? ' active' : ''}`}
            onClick={() => setTab('checks')}
          >
            الفحص الذاتي
          </button>
        </div>

        {tab === 'questions' && (
          <div id="tab-questions">
            <p className="text-[0.82rem] text-[var(--ink-3)] mb-4 leading-relaxed">
              مجموع العلامات: <b><K t={TOTAL_MARKS} /></b> = آلي <b><K t={AUTO_MAX} /></b> + مراجعة
              يدوية <b><K t={MANUAL_MAX} /></b>. الدرس الأول: <K t={30} /> (<K t={14} /> حصرية +{' '}
              <K t={16} /> مشتركة) · الدرس الثاني: <K t={36} /> (<K t={20} /> حصرية + <K t={16} />{' '}
              مشتركة).
            </p>
            {QUESTIONS.map((q, qi) => (
              <div key={q.id} className="card p-5 mb-4">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="chip chip-navy">
                    السؤال <K t={qi + 1} />
                  </span>
                  <span className="chip chip-teal">{q.topic}</span>
                  <span className="chip">
                    {q.lesson === 1
                      ? 'الدرس الأول'
                      : q.lesson === 2
                        ? 'الدرس الثاني'
                        : 'الدرسان معاً'}{' '}
                    · ص <K t={`\\text{${q.pages.replace('–', '-')}}`} />
                  </span>
                  <span className="chip chip-amber">
                    <K t={qMarks(q)} /> {marksWordAr(qMarks(q))}
                  </span>
                  <span className="chip chip-sm">{q.skill}</span>
                </div>
                <p className="text-[0.92rem] leading-[2] mb-2">
                  <Rich text={q.intro} />
                </p>
                {q.diagram && <QuestionDiagram id={q.diagram} showTitle={false} compact />}
                {q.parts.map((p) => (
                  <div key={p.id} className="res-part">
                    <div className="flex items-start gap-2.5 flex-wrap">
                      <span className="part-letter part-letter-sm">{partLetter(q, p)}</span>
                      <p className="flex-1 min-w-[220px] leading-[2] text-[0.9rem]">
                        <Rich text={p.text} />
                      </p>
                      <span className="chip chip-xs">
                        {typeLabel(p)} · <K t={p.marks} /> {marksWordAr(p.marks)}
                      </span>
                    </div>
                    {p.type === 'mcq' ? (
                      <div className="grid sm:grid-cols-2 gap-1.5 mt-2 text-[0.85rem]">
                        {p.options.map((o) => {
                          const hit = o.c === p.answer
                          return (
                            <div
                              key={o.c}
                              className={`border rounded-lg px-2.5 py-1.5 ${
                                hit
                                  ? 'border-[#bfe5cf] bg-[var(--green-soft)] font-bold'
                                  : 'border-[var(--line)] bg-white'
                              }`}
                            >
                              <b className="opt-code opt-code-inline">{o.c}</b>{' '}
                              <Rich text={o.t} />
                              {hit ? ' ✓' : ''}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="text-[0.86rem] mt-2">
                        <b className="text-[var(--green)]">المفتاح:</b> <CorrectAnswer part={p} />
                      </p>
                    )}
                    {p.type === 'text' && p.rubric.length > 0 && (
                      <p className="text-[0.8rem] text-[var(--amber)] font-semibold mt-1.5">
                        سلم التقييم:{' '}
                        {p.rubric.map((r, ri) => (
                          <span key={ri}>
                            {ri > 0 ? ' · ' : ''}
                            <Rich text={r} />
                          </span>
                        ))}
                      </p>
                    )}
                    <div className="sol-box">
                      {p.solution.map((s, si) => (
                        <p key={si} className="leading-[2]">
                          <Rich text={s} />
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
                <p className="text-[0.74rem] text-[var(--ink-3)] mt-3 border-t border-dashed border-[var(--line)] pt-2">
                  <b>المراجع:</b> {q.refs.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'attempts' && (
          <div id="tab-attempts">
            <div className="flex items-center gap-3 flex-wrap mb-4">
              <p className="text-[0.85rem] text-[var(--ink-2)]">
                المحاولات المحفوظة محلياً على هذا الجهاز: <b><K t={history.length} /></b>
              </p>
              <button
                id="btn-clear-hist"
                type="button"
                className="btn btn-ghost btn-xs btn-danger-text ms-auto"
                onClick={() => {
                  setSelectedId(null)
                  onClearHistory()
                }}
              >
                مسح سجل المحاولات
              </button>
            </div>

            {history.length === 0 ? (
              <div className="card p-8 text-center text-[var(--ink-3)]">
                لا توجد محاولات مسلَّمة بعد على هذا الجهاز.
              </div>
            ) : (
              <div className="card overflow-x-auto">
                <table className="ttable">
                  <thead>
                    <tr>
                      <th>الطالب</th>
                      <th>التسليم</th>
                      <th>الزمن</th>
                      <th>
                        آلي / <K t={AUTO_MAX} />
                      </th>
                      <th>
                        يدوي / <K t={MANUAL_MAX} />
                      </th>
                      <th>الحالة</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].reverse().map((a) => {
                      const r = computeResult(a.answers, a.manual)
                      return (
                        <tr key={a.id}>
                          <td className="font-bold">{a.name}</td>
                          <td dir="ltr" className="text-left text-[0.78rem]">
                            {a.submittedAt
                              ? new Date(a.submittedAt).toISOString().slice(0, 16).replace('T', ' ')
                              : '—'}
                          </td>
                          <td>
                            <ClockK sec={a.timeTaken ?? 0} />
                          </td>
                          <td>
                            <b><K t={r.autoScore} /></b>
                          </td>
                          <td>
                            <K t={r.manualGiven} />
                            {r.manualPending > 0 && (
                              <span className="text-[var(--amber)] text-[0.72rem]">
                                {' '}
                                (متبقٍ <K t={r.manualPending} />)
                              </span>
                            )}
                          </td>
                          <td>
                            {r.manualPending > 0 ? (
                              <span className="chip badge-wait chip-xs">بانتظار المراجعة</span>
                            ) : (
                              <span className="chip badge-ok chip-xs">مكتملة</span>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-teal btn-xs"
                              onClick={() => openDetail(a)}
                            >
                              عرض وتقييم
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {selectedAttempt && (() => {
              const r = computeResult(selectedAttempt.answers, selectedAttempt.manual)
              return (
                <div id="attempt-detail" className="card p-5 mt-5">
                  <div className="flex items-center gap-3 flex-wrap mb-3">
                    <h3 className="font-black text-[var(--navy)] text-lg">
                      محاولة: {selectedAttempt.name}
                    </h3>
                    <span className="chip chip-navy">
                      الإجمالي: <K t={r.knownEarned} /> / <K t={TOTAL_MARKS} />
                    </span>
                    <span className="chip badge-ok chip-sm">
                      صحيحة <K t={r.correct} />
                    </span>
                    <span className="chip badge-no chip-sm">
                      خاطئة <K t={r.wrong} />
                    </span>
                    <span className="chip badge-skip chip-sm">
                      غير مجابة <K t={r.skipped} />
                    </span>
                    <div className="ms-auto flex gap-2 flex-wrap">
                      <button
                        type="button"
                        className="btn btn-teal btn-xs"
                        onClick={() => downloadReport(selectedAttempt, r)}
                      >
                        تنزيل TXT
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={() =>
                          printDoc(
                            `تقرير محاولة — ${escapeHtml(selectedAttempt.name)}`,
                            buildAttemptPrintHtml(selectedAttempt),
                          )
                        }
                      >
                        طباعة التقرير
                      </button>
                    </div>
                  </div>
                  <p className="text-[0.8rem] text-[var(--ink-3)] mb-3">
                    ضع علامة كل بند يدوي (تعليل/تصحيح) وفق السلم، ثم احفظ التقييم. تُقبل الصيغ
                    المكافئة صحيحة المعنى.
                  </p>
                  {QUESTIONS.map((q, qi) => (
                    <div key={q.id} className="border border-[var(--line)] rounded-xl p-4 mb-3">
                      <p className="font-bold text-[0.9rem] mb-2">
                        السؤال <K t={qi + 1} /> — {q.topic}
                      </p>
                      {q.parts.map((p) => {
                        const g = r.perPart[p.id]
                        return (
                          <div key={p.id} className="res-part mt-2">
                            <div className="flex items-start gap-2 flex-wrap">
                              <span className="part-letter part-letter-xs">
                                {partLetter(q, p)}
                              </span>
                              <p className="flex-1 min-w-[200px] text-[0.85rem] leading-[1.9]">
                                <Rich text={p.text} />
                              </p>
                              {p.manual ? (
                                <label className="flex items-center gap-1.5 text-[0.78rem] font-bold text-[var(--amber)]">
                                  العلامة:
                                  <input
                                    type="number"
                                    className="num-input num-input-sm"
                                    data-mid={p.id}
                                    min={0}
                                    max={p.marks}
                                    step={0.5}
                                    value={draftManual[p.id] ?? ''}
                                    onChange={(e) =>
                                      setDraftManual((prev) => ({
                                        ...prev,
                                        [p.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="—"
                                  />{' '}
                                  / <K t={p.marks} />
                                </label>
                              ) : (
                                <span
                                  className={`chip chip-xs ${
                                    !g.answered ? 'badge-skip' : g.ok ? 'badge-ok' : 'badge-no'
                                  }`}
                                >
                                  <K t={g.earned ?? 0} /> / <K t={p.marks} />
                                </span>
                              )}
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2 mt-2 text-[0.82rem]">
                              <div className="border border-[var(--line)] rounded-lg p-2 bg-white">
                                <p className="text-[0.68rem] font-bold text-[var(--ink-3)] mb-0.5">
                                  إجابة الطالب
                                </p>
                                <StudentAnswer part={p} answers={selectedAttempt.answers} />
                              </div>
                              <div className="border border-[#bfe5cf] rounded-lg p-2 bg-[var(--green-soft)]">
                                <p className="text-[0.68rem] font-bold text-[var(--green)] mb-0.5">
                                  المفتاح
                                </p>
                                <CorrectAnswer part={p} />
                              </div>
                            </div>
                            {p.type === 'text' && p.rubric.length > 0 && (
                              <p className="text-[0.75rem] text-[var(--amber)] mt-1.5">
                                السلم:{' '}
                                {p.rubric.map((rb, ri) => (
                                  <span key={ri}>
                                    {ri > 0 ? ' · ' : ''}
                                    <Rich text={rb} />
                                  </span>
                                ))}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                  <div className="flex gap-2 flex-wrap">
                    <button
                      id="btn-save-manual"
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSaveManual}
                    >
                      حفظ التقييم اليدوي
                    </button>
                    <button
                      id="btn-close-detail"
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setSelectedId(null)}
                    >
                      إغلاق التفاصيل
                    </button>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {tab === 'checks' && (
          <div id="tab-checks" className="card p-5">
            <p className="font-bold text-[0.95rem] mb-3">
              نتيجة الفحص الذاتي المنفَّذ في المتصفح: <K t={passedChecks} /> / <K t={checks.length} />
            </p>
            {checks.map((c, idx) => (
              <div key={idx} className={`check-row ${c.pass ? 'ok' : 'fail'}`}>
                <b>{c.pass ? '✓' : '✗'}</b>
                <span className="flex-1">
                  {c.name}
                  {c.detail ? (
                    <span className="opacity-75 text-[0.78rem]"> ({c.detail})</span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
