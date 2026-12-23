import { BranchMaterial } from '../../components/BranchBlock'
import { Figure } from '../../components/Figures'
import { Formula, Rich } from '../../components/Formula'
import { ResultDetails } from '../../components/ResultDetails'
import { gradeExam } from '../../exam/grade'
import { EXAM_TITLE, OPTION_LETTERS, QUESTIONS } from '../../exam/questions'
import { formatMark, marksText } from '../../exam/text'
import type { Attempt, Branch, ExamKey } from '../../exam/types'
import { KeyList } from './KeyView'

/* نسخ الطباعة: ورقة أسئلة للكتابة عليها، ونموذج إجابة، ونتيجة طالب */

const dots = (n: number) => '.'.repeat(n)

function PaperAnswer({ branch }: { branch: Branch }) {
  switch (branch.type) {
    case 'mcq':
      return (
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
          {branch.options.map((option, index) => (
            <li key={option.id} className="flex items-center gap-2">
              <span className="inline-block size-3.5 flex-none rounded-full border border-black" />
              <span>{OPTION_LETTERS[index]}.</span>
              {option.figure ? (
                <span className="block w-32">
                  <Figure id={option.figure} />
                </span>
              ) : (
                <Rich text={option.text ?? ''} />
              )}
            </li>
          ))}
        </ul>
      )
    case 'tf':
      return (
        <ul className="grid gap-1">
          {branch.statements.map((statement) => (
            <li key={statement.id} className="flex justify-between gap-6">
              <span>{statement.text}</span>
              <span className="flex-none">(صح / خطأ)</span>
            </li>
          ))}
        </ul>
      )
    case 'fill':
      if (branch.table)
        return (
          <table className="lab-table">
            <thead>
              <tr>
                {branch.table.head.map((cell) => (
                  <th key={cell}>
                    <Rich text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {branch.table.rows.map((row) => (
                <tr key={row.label}>
                  <th>
                    <Rich text={row.label} />
                  </th>
                  {row.cells.map((cell, index) => (
                    <td key={index}>{typeof cell === 'string' ? cell : ''}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )
      return (
        <ul className="grid gap-1">
          {branch.items.map((item) => (
            <li key={item.id}>
              <Rich text={item.label} />: {dots(18)}
            </li>
          ))}
        </ul>
      )
    case 'dropdown':
      return (
        <div className="grid gap-1.5">
          <p className="leading-[2.100]">
            {branch.sentence.split(/(\{b\d\})/g).map((piece, index) => {
              const order = branch.blanks.findIndex((blank) => piece === `{${blank.id}}`)
              return <span key={index}>{order < 0 ? piece : `(${order + 1}) ${dots(20)}`}</span>
            })}
          </p>
          {branch.blanks.map((blank, index) => (
            <p key={blank.id}>
              خيارات الفراغ ({index + 1}):{' '}
              {blank.options.map((option, i) => (
                <span key={option}>
                  {i > 0 && ' / '}
                  <Rich text={option} />
                </span>
              ))}
            </p>
          ))}
        </div>
      )
    case 'match':
      return (
        <div className="grid grid-cols-2 gap-x-8">
          <ul className="grid gap-1">
            {branch.prompts.map((prompt) => (
              <li key={prompt.id}>
                <Rich text={prompt.text} /> {dots(14)}
              </li>
            ))}
          </ul>
          <p>
            الخيارات:{' '}
            {branch.options.map((option, i) => (
              <span key={option.id}>
                {i > 0 && ' / '}
                <Rich text={option.text} />
              </span>
            ))}
          </p>
        </div>
      )
    case 'classify':
      return (
        <div className="grid gap-2">
          <p>
            العناصر:{' '}
            {branch.items.map((item, i) => (
              <span key={item.id}>
                {i > 0 && ' ، '}
                <Rich text={item.text} />
              </span>
            ))}
          </p>
          <table className="lab-table">
            <thead>
              <tr>
                {branch.bins.map((bin) => (
                  <th key={bin.id}>{bin.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {branch.bins.map((bin) => (
                  <td key={bin.id} style={{ height: '5.5rem' }} />
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )
    case 'formula':
      return (
        <ul className="grid gap-2">
          {branch.fields.map((field) => (
            <li key={field.id}>
              {field.label}: {dots(34)}
            </li>
          ))}
        </ul>
      )
    case 'lewis':
      return (
        <p className="py-7 text-center text-[2.400rem] leading-none" style={{ fontFamily: 'KaTeX_Main, serif' }}>
          {branch.symbol}
        </p>
      )
    case 'equation':
      return (
        <div className="grid gap-3">
          <p>المواد: {branch.words.map((word) => word.text).join(' / ')}</p>
          <p dir="ltr">{dots(110)}</p>
        </div>
      )
  }
}

export function PaperExam() {
  return (
    <div className="grid gap-6">
      <header className="border-b-2 border-black pb-3">
        <h1 className="font-display text-[1.700rem] font-bold">{EXAM_TITLE}</h1>
        <p className="mt-3 flex justify-between gap-6">
          <span>اسم الطالب: {dots(60)}</span>
          <span>العلامة: {dots(12)} من 100</span>
        </p>
      </header>
      {QUESTIONS.map((question) => (
        <section key={question.number} className="grid gap-3">
          <div className="keep grid gap-2">
            <h2 className="font-display text-[1.150rem] font-bold">
              السؤال {question.number} ({marksText(question.branches.reduce((sum, branch) => sum + branch.marks, 0))})
            </h2>
            {question.stem && (
              <p>
                <Rich text={question.stem} />
              </p>
            )}
            {question.strip && (
              <p className="flex flex-wrap gap-x-5">
                {question.strip.map((atom) => (
                  <Formula key={atom} ce={atom} />
                ))}
              </p>
            )}
            {question.figure && (
              <div className="mx-auto w-full max-w-[23rem]">
                <Figure id={question.figure} />
              </div>
            )}
          </div>
          {question.branches.map((branch, index) => (
            <article key={branch.id} className="keep grid gap-2">
              <p className="font-semibold">
                {index + 1}. <Rich text={branch.prompt} /> ({marksText(branch.marks)})
              </p>
              <div className="mx-auto w-full max-w-[23rem] empty:hidden">
                <BranchMaterial branch={branch} />
              </div>
              <PaperAnswer branch={branch} />
            </article>
          ))}
        </section>
      ))}
    </div>
  )
}

export function PaperKey({ examKey }: { examKey: ExamKey }) {
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-[1.700rem] font-bold">نموذج الإجابة: {EXAM_TITLE}</h1>
      <KeyList examKey={examKey} />
    </div>
  )
}

export function PaperResult({ attempt, examKey }: { attempt: Attempt; examKey: ExamKey }) {
  const result = gradeExam(attempt.answers, examKey)
  const { counts } = result
  return (
    <div className="grid gap-6">
      <header className="border-b-2 border-black pb-3">
        <h1 className="font-display text-[1.700rem] font-bold">{EXAM_TITLE}</h1>
        <p className="mt-2 text-[1.150rem] font-semibold">
          {attempt.name}: {formatMark(result.score)} من 100 (<bdi dir="ltr">{formatMark(result.score)}%</bdi>)
        </p>
        <p>
          فروع صحيحة {counts.correct}، صحيحة جزئياً {counts.partial}، خاطئة {counts.wrong}، غير مجابة {counts.blank}
        </p>
      </header>
      <ResultDetails answers={attempt.answers} result={result} examKey={examKey} />
    </div>
  )
}
