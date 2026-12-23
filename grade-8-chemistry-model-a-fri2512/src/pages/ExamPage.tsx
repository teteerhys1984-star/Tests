import { useEffect, useMemo, useRef, useState } from 'react'
import { BranchBlock } from '../components/BranchBlock'
import { ContactBar, QuestionMap, SoundToggle } from '../components/Chrome'
import { Figure } from '../components/Figures'
import { Formula, Rich } from '../components/Formula'
import { FlatTube, GraduatedTube } from '../components/Vessel'
import { progressOf } from '../exam/progress'
import { BRANCHES, EXAM_TITLE, QUESTIONS } from '../exam/questions'
import { branchesText, marksText } from '../exam/text'
import type { Answer, Answers } from '../exam/types'

type Props = {
  name: string
  answers: Answers
  current: number
  onAnswer: (id: string, value: Answer) => void
  onGo: (index: number) => void
  onReview: () => void
  onSubmit: () => void
}

const TOTAL = BRANCHES.length

export function ExamPage({ name, answers, current, onAnswer, onGo, onReview, onSubmit }: Props) {
  const question = QUESTIONS[current]
  const last = current === QUESTIONS.length - 1
  const progress = useMemo(() => progressOf(answers), [answers])
  const [mapOpen, setMapOpen] = useState(false)
  const direction = useRef<'next' | 'prev'>('next')
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  const go = (index: number) => {
    setMapOpen(false)
    if (index === current) return
    direction.current = index > current ? 'next' : 'prev'
    moved.current = true
    onGo(index)
  }
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [current])
  useEffect(() => {
    if (!mapOpen) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setMapOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [mapOpen])

  const left = TOTAL - progress.branches
  const counts = (
    <dl className="grid gap-0.5 text-[0.980rem]">
      {[
        ['الفروع المجابة', `${progress.branches} من ${TOTAL}`],
        ['الفروع غير المجابة', String(left)],
        ['الأسئلة المكتملة', `${progress.questions} من ${QUESTIONS.length}`],
      ].map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-white/80">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  )

  return (
    <div className="flex min-h-dvh flex-col lg:pr-[16.500rem] xl:pr-[20rem]">
      {/* ------------------------------ لوح الحاسوب */}
      <aside className="on-cobalt fixed inset-y-0 right-0 z-30 hidden w-[16.500rem] flex-col gap-5 overflow-y-auto bg-cobalt-800 px-4 py-6 xl:w-[20rem] xl:px-6 text-white lg:flex">
        <div>
          <p className="font-display text-[1.150rem] font-bold">{EXAM_TITLE}</p>
          <p className="mt-2 inline-block max-w-full truncate rounded-md bg-white px-3 py-0.5 font-medium text-cobalt-900">{name}</p>
        </div>
        <div className="flex items-stretch gap-3">
          <QuestionMap answers={answers} current={current} onGo={go} className="flex-1 grid-cols-3 content-between" />
          <GraduatedTube level={progress.branches / TOTAL} className="h-[19.500rem] w-auto flex-none" />
        </div>
        {counts}
        <div className="mt-auto grid gap-2">
          <button type="button" className="btn btn-glass w-full" data-review onClick={onReview}>
            مراجعة الإجابات
          </button>
          <button type="button" className="btn btn-sodium w-full" data-submit onClick={onSubmit}>
            تسليم الاختبار
          </button>
          <SoundToggle className="w-full" />
        </div>
      </aside>

      {/* ------------------------------ أعلى الهاتف والتابلت */}
      <header className="on-cobalt sticky top-0 z-30 bg-cobalt-800 text-white lg:hidden">
        <div className="mx-auto max-w-[70rem] px-5 pb-3 sm:px-8">
          <div className="flex min-h-12 items-center justify-between gap-3">
            <p className="font-display text-[1.050rem] font-bold">
              السؤال {question.number} <span className="font-medium text-white/75">من {QUESTIONS.length}</span>
            </p>
            <div className="flex items-center gap-1">
              <p className="text-[0.920rem] text-white/85">
                {progress.branches} من {TOTAL} فرعاً
              </p>
              <SoundToggle compact className="-me-2" />
            </div>
          </div>
          <FlatTube done={progress.branches} total={TOTAL} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[74rem] flex-1 px-5 pt-6 pb-10 sm:px-8 lg:pt-9 lg:pb-14 xl:px-12">
        <article key={question.number} className={`enter-${direction.current}`} data-question={question.number}>
          <div className={question.figure || question.strip ? 'grid gap-6 pb-8 xl:grid-cols-[38fr_62fr] xl:gap-12' : 'pb-6'}>
            <div>
              <div className="flex items-end justify-between gap-4">
                <h2 ref={heading} tabIndex={-1} className="flex items-baseline gap-3 font-display text-cobalt-800 outline-none">
                  <span className="text-[1.250rem] font-semibold">السؤال</span>
                  <span className="text-[3.900rem] leading-[1.050] font-extrabold">{question.number}</span>
                </h2>
                <p className="pb-2.5 text-ink-3">{marksText(question.branches.reduce((sum, branch) => sum + branch.marks, 0))}</p>
              </div>
              {question.stem && (
                <p className="mt-3 text-[1.120rem] leading-[1.900] text-pretty">
                  <Rich text={question.stem} />
                </p>
              )}
            </div>
            {question.strip && (
              <ul className="flex flex-wrap content-center gap-2" aria-label="الأعداد الذرّية">
                {question.strip.map((atom) => (
                  <li key={atom} className="surface grid h-14 min-w-[4.300rem] place-items-center rounded-xl px-3 text-[1.150rem]">
                    <Formula ce={atom} />
                  </li>
                ))}
              </ul>
            )}
            {question.figure &&
              (question.figure === 'ribbon' ? (
                <Figure id="ribbon" />
              ) : (
                <div className="surface p-4 sm:p-6">
                  <Figure id={question.figure} />
                </div>
              ))}
          </div>
          {question.branches.map((branch, index) => (
            <BranchBlock key={branch.id} branch={branch} index={index} value={answers[branch.id]} onAnswer={onAnswer} />
          ))}
        </article>

        {last && (
          <div className="mb-6 rounded-2xl bg-cobalt-100 px-5 py-5 sm:px-7">
            <p className="leading-relaxed">
              {left === 0 ? (
                'أجبت عن الفروع كلها. يمكنك التسليم الآن.'
              ) : (
                <>
                  أجبت عن {progress.branches} من {TOTAL} فرعاً، وبقي {branchesText(left)}.
                  {progress.started > 0 && ` عدد الفروع التي لم تكتمل إجابتها: ${progress.started}.`}
                </>
              )}
            </p>
            {progress.firstOpen !== null && progress.firstOpen !== current && (
              <button type="button" className="mt-1 min-h-11 font-semibold text-cobalt-700 underline underline-offset-[6px]" onClick={() => go(progress.firstOpen ?? 0)}>
                انتقل إلى السؤال {progress.firstOpen + 1}
              </button>
            )}
            <button type="button" className="mt-1 block min-h-11 font-semibold text-cobalt-700 underline underline-offset-[6px]" data-review onClick={onReview}>
              راجع إجاباتك قبل التسليم
            </button>
          </div>
        )}

        <nav className="hidden items-center justify-between border-t border-line pt-6 lg:flex" aria-label="التنقّل بين الأسئلة">
          <button type="button" className="btn btn-quiet" disabled={current === 0} onClick={() => go(current - 1)}>
            السؤال السابق
          </button>
          {last ? (
            <button type="button" className="btn btn-sodium px-8" data-submit onClick={onSubmit}>
              تسليم الاختبار
            </button>
          ) : (
            <button type="button" className="btn btn-primary" data-next onClick={() => go(current + 1)}>
              السؤال التالي
            </button>
          )}
        </nav>
      </main>

      <ContactBar className="pb-[4.900rem] lg:pb-0" />

      {/* ------------------------------ أسفل الهاتف والتابلت */}
      <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        {mapOpen && <div className="fixed inset-0 bg-cobalt-950/45" onClick={() => setMapOpen(false)} />}
        {mapOpen && (
          <div id="question-sheet" className="on-cobalt sheet relative rounded-t-3xl bg-cobalt-800 px-5 pt-5 pb-5 text-white sm:px-8">
            <div className="mx-auto grid max-w-[34rem] gap-4">
              <QuestionMap answers={answers} current={current} onGo={go} className="grid-cols-4 sm:grid-cols-6" />
              {counts}
              <button type="button" className="btn btn-glass w-full" data-review onClick={onReview}>
                مراجعة الإجابات
              </button>
              <button type="button" className="btn btn-sodium w-full" data-submit onClick={onSubmit}>
                تسليم الاختبار
              </button>
            </div>
          </div>
        )}
        <div className="relative border-t border-line bg-white px-3 pt-2 pb-[max(0.500rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto grid max-w-[40rem] grid-cols-[auto_1fr_auto] items-center gap-2">
            <button type="button" className="btn btn-quiet px-4" disabled={current === 0} onClick={() => go(current - 1)}>
              السابق
            </button>
            <button
              type="button"
              className="btn px-2 text-cobalt-800 hover:bg-cobalt-50"
              data-map
              aria-expanded={mapOpen}
              aria-controls="question-sheet"
              onClick={() => setMapOpen(!mapOpen)}
            >
              {mapOpen ? 'إغلاق' : 'كل الأسئلة'}
            </button>
            {last ? (
              <button type="button" className="btn btn-sodium px-4" data-submit onClick={onSubmit}>
                تسليم الاختبار
              </button>
            ) : (
              <button type="button" className="btn btn-primary px-5" data-next onClick={() => go(current + 1)}>
                التالي
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
