import type { ReactNode } from 'react'
import { BranchMaterial } from '../../components/BranchBlock'
import { Figure, LewisAtom } from '../../components/Figures'
import { Formula, Rich, Typed } from '../../components/Formula'
import { EquationLine, SourceNote } from '../../components/ResultDetails'
import { BRANCHES, OPTION_LETTERS, QUESTIONS } from '../../exam/questions'
import { LESSON_TITLES, LEVEL_TEXT, marksText, TYPE_TEXT } from '../../exam/text'
import { ARROW } from '../../exam/types'
import type { Branch, ExamKey, KeyEntry, LessonNumber } from '../../exam/types'
import { cn } from '../../utils/cn'

const Right = ({ children }: { children: ReactNode }) => (
  <span className="rounded-md bg-right-soft px-2 py-0.5 font-semibold text-right">{children}</span>
)
const Row = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-2 first:border-t-0">
    <span className="leading-relaxed">{label}</span>
    <span>{children}</span>
  </div>
)
const Box = ({ children }: { children: ReactNode }) => <div className="overflow-hidden rounded-xl border border-line bg-white">{children}</div>

/** الإجابة الصحيحة لكل نوع، ومعها جميع خيارات القوائم المنسدلة */
function KeyAnswer({ branch, entry }: { branch: Branch; entry: KeyEntry }) {
  switch (branch.type) {
    case 'mcq':
      return (
        <Box>
          {branch.options.map((option, index) => (
            <Row
              key={option.id}
              label={
                <span className="flex items-center gap-3">
                  <span className="font-semibold">{OPTION_LETTERS[index]}.</span>
                  {option.figure ? (
                    <span className="block w-36">
                      <Figure id={option.figure} />
                    </span>
                  ) : (
                    <Rich text={option.text ?? ''} />
                  )}
                </span>
              }
            >
              {option.id === entry.answer && <Right>الإجابة الصحيحة</Right>}
            </Row>
          ))}
        </Box>
      )
    case 'tf': {
      const answer = entry.answer as Record<string, boolean>
      return (
        <Box>
          {branch.statements.map((statement) => (
            <Row key={statement.id} label={statement.text}>
              <Right>{answer[statement.id] ? 'صح' : 'خطأ'}</Right>
            </Row>
          ))}
        </Box>
      )
    }
    case 'fill': {
      const answer = entry.answer as Record<string, number>
      return (
        <Box>
          {branch.items.map((item) => (
            <Row key={item.id} label={<Rich text={item.label} />}>
              <Right>{answer[item.id]}</Right>
            </Row>
          ))}
        </Box>
      )
    }
    case 'dropdown': {
      const answer = entry.answer as Record<string, string[]>
      return (
        <div className="grid gap-3">
          <p className="rounded-xl border border-line bg-white px-4 py-3 leading-[2.150]">
            {branch.sentence.split(/(\{b\d\})/g).map((piece, index) => {
              const blank = branch.blanks.find((item) => piece === `{${item.id}}`)
              return blank ? (
                <Right key={blank.id}>
                  <Rich text={answer[blank.id].join(' أو ')} />
                </Right>
              ) : (
                <span key={index}>{piece}</span>
              )
            })}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 print:grid-cols-2">
            {branch.blanks.map((blank, index) => (
              <div key={blank.id} className="keep rounded-xl border border-line bg-white px-4 py-3">
                <p className="font-semibold">خيارات الفراغ {index + 1}</p>
                <ul className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {blank.options.map((option) => (
                    <li key={option}>
                      {answer[blank.id].includes(option) ? (
                        <Right>
                          <Rich text={option} /> (صحيح)
                        </Right>
                      ) : (
                        <Rich text={option} />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )
    }
    case 'match': {
      const answer = entry.answer as Record<string, string>
      const extra = branch.options.filter((option) => !Object.values(answer).includes(option.id))
      return (
        <div className="grid gap-2">
          <Box>
            {branch.prompts.map((prompt) => (
              <Row key={prompt.id} label={<Rich text={prompt.text} />}>
                <Right>{branch.options.find((option) => option.id === answer[prompt.id])?.text}</Right>
              </Row>
            ))}
          </Box>
          <p className="text-[0.950rem] text-ink-2">خيارات زائدة: {extra.map((option) => option.text).join('، ')}.</p>
        </div>
      )
    }
    case 'classify': {
      const answer = entry.answer as Record<string, string>
      return (
        <Box>
          {branch.bins.map((bin) => (
            <Row key={bin.id} label={<span className="font-medium">{bin.label}</span>}>
              <span className="flex flex-wrap gap-2">
                {branch.items
                  .filter((item) => answer[item.id] === bin.id)
                  .map((item) => (
                    <Right key={item.id}>
                      <Rich text={item.text} />
                    </Right>
                  ))}
              </span>
            </Row>
          ))}
        </Box>
      )
    }
    case 'formula': {
      if (branch.mode === 'config')
        return (
          <Box>
            <Row label={branch.fields[0].label}>
              <Right>
                <bdi dir="ltr">{(entry.answer as { levels: number[] }).levels.join('-')}</bdi>
              </Right>
            </Row>
          </Box>
        )
      const answer = entry.answer as Record<string, string[]>
      return (
        <Box>
          {branch.fields.map((field) => (
            <Row
              key={field.id}
              label={
                <>
                  {field.label} <span className="text-ink-3">({marksText(entry.partMarks?.[field.id] ?? 0)})</span>
                </>
              }
            >
              <span className="flex flex-wrap items-center gap-2">
                <Right>
                  <Typed text={answer[field.id][0]} />
                </Right>
                {answer[field.id].length > 1 && (
                  <span className="text-[0.950rem] text-ink-2">
                    يُقبل أيضاً: {answer[field.id].slice(1).map((form, i) => (
                      <span key={form}>
                        {i > 0 && ' ، '}
                        <Typed text={form} />
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </Row>
          ))}
        </Box>
      )
    }
    case 'lewis':
      return (
        <div className="w-fit rounded-xl border border-line bg-white p-3">
          <LewisAtom symbol={branch.symbol} dots={{ top: 2, right: 1, bottom: 2, left: 1 }} />
        </div>
      )
    case 'equation': {
      const answer = entry.answer as { left: string[]; right: string[] }
      const extra = branch.words.filter((word) => ![...answer.left, ...answer.right].includes(word.id))
      return (
        <div className="grid gap-2">
          <p className="rounded-xl border border-line bg-white px-4 py-3 text-center text-[1.100rem] font-semibold text-right">
            <EquationLine branch={branch} tokens={[...answer.left, ARROW, ...answer.right]} />
          </p>
          <p className="text-[0.950rem] text-ink-2">مواد زائدة في اللوحة: {extra.map((word) => word.text).join('، ')}.</p>
        </div>
      )
    }
  }
}

export function KeyList({ examKey, lesson = null }: { examKey: ExamKey; lesson?: LessonNumber | null }) {
  return (
    <div className="grid gap-14">
      {QUESTIONS.map((question) => {
        const shown = question.branches
          .map((branch, index) => ({ branch, index, entry: examKey[branch.id] }))
          .filter(({ entry }) => lesson === null || entry.source.lesson === lesson)
        if (shown.length === 0) return null
        return (
          <section key={question.number} id={`key-${question.number}`} className="scroll-mt-28" data-key-question={question.number}>
            <header className="keep flex items-baseline justify-between border-b-2 border-cobalt-700 pb-2">
              <h3 className="font-display text-[1.600rem] font-bold text-cobalt-800">السؤال {question.number}</h3>
              <p className="text-ink-2">{marksText(question.branches.reduce((sum, branch) => sum + branch.marks, 0))}</p>
            </header>
            {(question.stem || question.figure || question.strip) && (
              <div className="keep grid gap-4 pt-4 lg:grid-cols-[1fr_1.100fr] print:grid-cols-[1fr_1fr]">
                {question.stem && (
                  <p className="leading-relaxed">
                    <Rich text={question.stem} />
                  </p>
                )}
                {question.figure && (
                  <div className={cn(question.figure !== 'ribbon' && 'surface p-4')}>
                    <Figure id={question.figure} />
                  </div>
                )}
                {question.strip && (
                  <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    {question.strip.map((atom) => (
                      <li key={atom}>
                        <Formula ce={atom} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {shown.map(({ branch, index, entry }) => (
              <article key={branch.id} data-key={branch.id} className="grid gap-4 border-b border-line py-7 last:border-b-0">
                <div>
                  <p className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 text-[0.950rem] text-ink-2">
                    <span className="text-[1.050rem] font-semibold text-ink">الفرع {index + 1}</span>
                    <span>{marksText(branch.marks)}</span>
                    <span>{TYPE_TEXT[branch.type]}</span>
                    <span>{entry.skill}</span>
                    <span>المستوى: {LEVEL_TEXT[entry.level]}</span>
                  </p>
                  <p className="mt-1.5 text-[1.080rem] leading-[1.800] font-medium">
                    <Rich text={branch.prompt} />
                  </p>
                  <div className="max-w-[34rem]">
                    <BranchMaterial branch={branch} />
                  </div>
                </div>
                <KeyAnswer branch={branch} entry={entry} />
                <p className="keep rounded-xl bg-cobalt-50 px-4 py-3 leading-[1.900]">
                  <strong className="font-semibold text-cobalt-900">الشرح العلمي: </strong>
                  <Rich text={entry.explanation} />
                </p>
                <p className="keep leading-relaxed">
                  <strong className="font-semibold">معيار التصحيح:</strong> <Rich text={entry.rubric} />
                </p>
                <SourceNote entry={entry} />
              </article>
            ))}
          </section>
        )
      })}
    </div>
  )
}

/** ملخص التوزيع: كم فرعاً ودرجة لكل درس */
export function Coverage({ examKey, lesson, onPick }: { examKey: ExamKey; lesson: LessonNumber | null; onPick: (lesson: LessonNumber | null) => void }) {
  const lessons = ([1, 2, 3, 4] as const).map((number) => {
    const own = BRANCHES.filter((branch) => examKey[branch.id].source.lesson === number)
    return { number, ...LESSON_TITLES[number], count: own.length, marks: own.reduce((sum, branch) => sum + branch.marks, 0) }
  })
  return (
    <div className="surface overflow-x-auto">
      <table className="w-full min-w-[33rem] text-start">
        <thead>
          <tr className="border-b border-line text-[0.950rem] text-ink-2">
            {['الدرس', 'الصفحات', 'الفروع', 'الدرجات', 'العرض'].map((head) => (
              <th key={head} scope="col" className="px-5 py-3 text-start font-semibold">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lessons.map((entry) => (
            <tr key={entry.number} className="border-b border-line last:border-b-0">
              <th scope="row" className="px-5 py-2.5 text-start font-medium">
                {entry.order}: {entry.title}
              </th>
              <td className="px-5">
                <bdi>{entry.pages}</bdi>
              </td>
              <td className="px-5">{entry.count}</td>
              <td className="px-5">{entry.marks}</td>
              <td className="px-3">
                <button
                  type="button"
                  className="min-h-11 rounded-lg px-2 font-medium text-cobalt-700 underline underline-offset-[6px]"
                  onClick={() => onPick(lesson === entry.number ? null : entry.number)}
                >
                  {lesson === entry.number ? 'عرض الكل' : 'فروع هذا الدرس'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
