import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { STORAGE_KEYS } from '../../config'
import { EXAM_TITLE, QUESTIONS } from '../../exam/questions'
import { loadAttempts, removeAttempt } from '../../exam/store'
import type { Attempt, LessonNumber } from '../../exam/types'
import { openKey } from '../../exam/unseal'
import { cn } from '../../utils/cn'
import { AttemptsView } from './AttemptsView'
import { isPassword } from './gate'
import { Coverage, KeyList } from './KeyView'
import { PaperExam, PaperKey, PaperResult } from './Paper'

const FLAG = STORAGE_KEYS.teacher
const inside = () => {
  try {
    return sessionStorage.getItem(FLAG) === 'yes'
  } catch {
    return false
  }
}
const remember = (value: boolean) => {
  try {
    if (value) sessionStorage.setItem(FLAG, 'yes')
    else sessionStorage.removeItem(FLAG)
  } catch {
    /* يبقى الدخول صالحاً حتى إغلاق الصفحة */
  }
}

export function TeacherApp() {
  const [entered, setEntered] = useState(inside)
  const enter = (value: boolean) => {
    remember(value)
    setEntered(value)
  }
  return entered ? <TeacherArea onLeave={() => enter(false)} /> : <Gate onEnter={() => enter(true)} />
}

function Gate({ onEnter }: { onEnter: () => void }) {
  const [text, setText] = useState('')
  const [wrong, setWrong] = useState(false)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isPassword(text)) onEnter()
    else setWrong(true)
  }
  return (
    <main className="on-cobalt grid min-h-dvh place-content-center bg-cobalt-950 px-5 py-10 text-white">
      <form onSubmit={submit} className="w-[min(100vw-2.500rem,25rem)]">
        <p className="text-white/75">{EXAM_TITLE}</p>
        <h1 className="mt-1 font-display text-[2.500rem] leading-tight font-extrabold">منطقة المعلم</h1>
        <label htmlFor="teacher-password" className="mt-8 block font-medium">
          كلمة المرور
        </label>
        <input
          id="teacher-password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          value={text}
          aria-invalid={wrong}
          aria-describedby={wrong ? 'teacher-wrong' : undefined}
          onChange={(event) => {
            setText(event.target.value)
            setWrong(false)
          }}
          className="mt-2 h-14 w-full rounded-xl bg-white px-4 text-[1.200rem] text-ink"
        />
        {wrong && (
          <p id="teacher-wrong" role="alert" className="mt-2 font-medium text-sodium-400">
            كلمة المرور غير صحيحة. تحقّق منها وأعد المحاولة.
          </p>
        )}
        <button type="submit" className="btn btn-sodium mt-5 w-full">
          دخول
        </button>
        <a href="#/" className="mt-4 inline-flex min-h-11 items-center text-white/85 underline decoration-white/40 underline-offset-[6px] hover:decoration-white">
          العودة إلى صفحة الطالب
        </a>
      </form>
    </main>
  )
}

const TABS = [
  { id: 'key', label: 'الأسئلة والإجابات' },
  { id: 'attempts', label: 'محاولات الطلاب' },
  { id: 'print', label: 'الطباعة' },
] as const
type Tab = (typeof TABS)[number]['id']

function TeacherArea({ onLeave }: { onLeave: () => void }) {
  const examKey = openKey()
  const [tab, setTab] = useState<Tab>('key')
  const [lesson, setLesson] = useState<LessonNumber | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts)
  const [paper, setPaper] = useState<{ content: ReactNode } | null>(null)

  /* تُبنى ورقة الطباعة ثم تُفتح نافذة الطباعة، وتُزال بعد إغلاقها */
  useEffect(() => {
    if (!paper) return
    document.body.dataset.printing = 'yes'
    const finish = () => setPaper(null)
    window.addEventListener('afterprint', finish)
    const timer = setTimeout(() => window.print(), 150)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('afterprint', finish)
      delete document.body.dataset.printing
    }
  }, [paper])

  const printResult = (attempt: Attempt) => setPaper({ content: <PaperResult attempt={attempt} examKey={examKey} /> })
  const sheets = [
    { title: 'ورقة الاختبار', text: 'الأسئلة الاثنا عشر بفروعها، مع مواضع للإجابة ودون أي حل.', make: () => <PaperExam />, id: 'exam' },
    { title: 'نموذج الإجابة', text: 'الإجابات وخيارات الفراغات والشروح ومعايير التصحيح والمصادر.', make: () => <PaperKey examKey={examKey} />, id: 'key' },
  ]

  return (
    <>
      <div className="min-h-dvh">
        <header className="on-cobalt sticky top-0 z-30 bg-cobalt-950 text-white">
          <div className="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-x-6 px-5 pt-3 sm:px-8">
            <p className="font-display text-[1.150rem] font-bold">منطقة المعلم</p>
            <button type="button" className="min-h-11 rounded-lg px-2 text-white/85 hover:text-white" data-leave onClick={onLeave}>
              الخروج
            </button>
            <div role="tablist" aria-label="أقسام منطقة المعلم" className="-mx-1 flex w-full gap-1 overflow-x-auto">
              {TABS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  data-tab={entry.id}
                  aria-selected={tab === entry.id}
                  className={cn(
                    'min-h-12 flex-none border-b-[3px] border-transparent px-3 font-medium text-white/80 transition-colors hover:text-white sm:px-4',
                    tab === entry.id && 'border-sodium-400 font-semibold text-white',
                  )}
                  onClick={() => {
                    setAttempts(loadAttempts())
                    setTab(entry.id)
                    window.scrollTo({ top: 0, behavior: 'instant' })
                  }}
                >
                  {entry.label}
                  {entry.id === 'attempts' && attempts.length > 0 && ` (${attempts.length})`}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[72rem] px-5 py-8 sm:px-8 lg:py-10">
          {tab === 'key' && (
            <div className="grid gap-10">
              <div className="min-w-0">
                <h1 className="mb-4 font-display text-[1.800rem] leading-snug font-extrabold text-cobalt-900">الأسئلة والإجابات والمصادر</h1>
                <Coverage examKey={examKey} lesson={lesson} onPick={setLesson} />
              </div>
              {lesson === null && (
                <nav aria-label="انتقال إلى سؤال" className="flex flex-wrap gap-1.5">
                  {QUESTIONS.map((question) => (
                    <button
                      key={question.number}
                      type="button"
                      className="surface size-12 rounded-xl font-display font-bold text-cobalt-800 transition-colors hover:border-cobalt-300 hover:bg-cobalt-50"
                      aria-label={`السؤال ${question.number}`}
                      onClick={() => document.getElementById(`key-${question.number}`)?.scrollIntoView()}
                    >
                      {question.number}
                    </button>
                  ))}
                </nav>
              )}
              <KeyList examKey={examKey} lesson={lesson} />
            </div>
          )}

          {tab === 'attempts' && (
            <AttemptsView attempts={attempts} examKey={examKey} onPrint={printResult} onRemove={(id) => setAttempts(removeAttempt(id))} />
          )}

          {tab === 'print' && (
            <div className="grid gap-10">
              <div className="grid gap-5 md:grid-cols-2">
                {sheets.map((sheet) => (
                  <section key={sheet.id} className="surface flex flex-col items-start gap-2 p-6">
                    <h2 className="font-display text-[1.350rem] font-bold text-cobalt-900">{sheet.title}</h2>
                    <p className="mb-3 leading-relaxed text-ink-2">{sheet.text}</p>
                    <button type="button" className="btn btn-primary mt-auto" data-print={sheet.id} onClick={() => setPaper({ content: sheet.make() })}>
                      طباعة {sheet.title}
                    </button>
                  </section>
                ))}
              </div>
              <section>
                <h2 className="mb-3 font-display text-[1.350rem] font-bold text-cobalt-900">نتائج الطلاب</h2>
                {attempts.length === 0 ? (
                  <p className="text-ink-2">لا توجد محاولات على هذا الجهاز بعد.</p>
                ) : (
                  <ul className="surface divide-y divide-line">
                    {attempts.map((attempt) => (
                      <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
                        <span className="font-medium">{attempt.name}</span>
                        <button type="button" className="btn btn-quiet" onClick={() => printResult(attempt)}>
                          طباعة النتيجة
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
      {paper && <div className="print-root">{paper.content}</div>}
    </>
  )
}
