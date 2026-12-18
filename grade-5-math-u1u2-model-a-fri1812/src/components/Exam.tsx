import { useEffect, useRef } from 'react'
import { AR_LETTERS, QUESTIONS, TOTAL_BRANCHES, TOTAL_QUESTIONS } from '../data'
import { answered } from '../lib/grade'
import type { Branch, GeoAns, MathAns } from '../lib/types'
import { Figure } from './figures'
import { Cloze, GeoInput, MathEditor, Mcq, Order } from './inputs'
import { Rich } from './Tex'

export function BranchInput({ b, v, set }: { b: Branch; v: unknown; set: (x: unknown) => void }) {
  switch (b.i.t) {
    case 'mcq':
      return <Mcq o={b.i.o} v={v as number | undefined} set={set} />
    case 'cloze':
      return <Cloze s={b.i.s} v={(v as string[]) ?? []} set={set} />
    case 'math':
      return <MathEditor b={b} v={(v as MathAns[]) ?? []} set={set} />
    case 'order':
      return <Order o={b.i.o} v={(v as number[]) ?? []} set={set} />
    case 'geo':
      return <GeoInput b={b} v={v as GeoAns | undefined} set={set} />
  }
}

export function Exam({
  answers, q, setQ, setAnswer, submit,
}: {
  answers: Record<string, unknown>
  q: number
  setQ: (n: number) => void
  setAnswer: (id: string, v: unknown) => void
  submit: () => void
}) {
  const question = QUESTIONS[q]
  const top = useRef<HTMLDivElement>(null)
  const done = QUESTIONS.reduce((s, qq) => s + qq.b.filter((b) => answered(b, answers[b.id])).length, 0)
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'start' })
    document.getElementById('nav-' + q)?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [q])
  return (
    <div className="exam" ref={top}>
      <div className="progress-wrap">
        <div className="progress-text">
          <span>أجبتِ عن <b dir="ltr">{done}</b> من <b dir="ltr">{TOTAL_BRANCHES}</b> فرعاً</span>
          <span className="muted">غير المجاب: <b dir="ltr">{TOTAL_BRANCHES - done}</b></span>
        </div>
        <div className="bar"><i style={{ width: `${(done / TOTAL_BRANCHES) * 100}%` }} /></div>
        <nav className="qnav" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((qq, i) => (
            <button key={qq.n} id={'nav-' + i} className={'qchip' + (i === q ? ' cur' : '')} onClick={() => setQ(i)} aria-label={`السؤال ${qq.n}`} aria-current={i === q}>
              <span className="qchip-n" dir="ltr">{qq.n}</span>
              <span className="qchip-d">
                {qq.b.map((b) => (
                  <i key={b.id} className={answered(b, answers[b.id]) ? 'on' : ''} />
                ))}
              </span>
            </button>
          ))}
        </nav>
      </div>

      <section className="card qcard">
        <div className="qhead">
          <span className="qbadge">السؤال <b dir="ltr">{question.n}</b> من <b dir="ltr">{TOTAL_QUESTIONS}</b></span>
          <div className="bjump">
            {question.b.map((b, i) => (
              <button key={b.id} className={'bj' + (answered(b, answers[b.id]) ? ' on' : '')} onClick={() => document.getElementById('br-' + b.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                الفرع {AR_LETTERS[i]}
              </button>
            ))}
          </div>
        </div>
        <div className="ctx"><Rich t={question.ctx} /></div>
        {question.fig && <div className="figbox"><Figure f={question.fig} /></div>}
      </section>

      {question.b.map((b, i) => (
        <section key={b.id} id={'br-' + b.id} className="card bcard">
          <div className="bhead">
            <span className="bl-badge">{AR_LETTERS[i]}</span>
            {answered(b, answers[b.id]) ? <span className="done">تمت الإجابة</span> : <span className="todo">لم تتم الإجابة</span>}
          </div>
          <div className="prompt"><Rich t={b.p} /></div>
          {b.fig && b.i.t !== 'geo' && <div className="figbox"><Figure f={b.fig} /></div>}
          <BranchInput b={b} v={answers[b.id]} set={(x) => setAnswer(b.id, x)} />
        </section>
      ))}

      <div className="pager">
        <button className="btn ghost" disabled={q === 0} onClick={() => setQ(q - 1)}>→ السؤال السابق</button>
        {q < QUESTIONS.length - 1 ? (
          <button className="btn" onClick={() => setQ(q + 1)}>السؤال التالي ←</button>
        ) : (
          <button className="btn submit" onClick={submit}>مراجعة الإجابات قبل التسليم</button>
        )}
      </div>
    </div>
  )
}
