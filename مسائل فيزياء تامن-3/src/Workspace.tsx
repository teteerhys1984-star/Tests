import { useRef, useState } from 'react'
import { Delete, Undo2, Keyboard, PenLine, Check, ChevronLeft, ChevronRight, Send, FlaskConical, CircleDot, Calculator } from 'lucide-react'
import { questions, lessons, TOTAL_POINTS, byN } from './questions'
import { Rich, MathView, abc, letters, nums } from './math'
import { Diagram } from './diagrams'

export type Attempt = { name: string; work: Record<string, string[]>; q: number; b: number; at?: number }

export const fieldLabels = ['القانون أو العلاقة الفيزيائية', 'التعويض بالقيم', 'خطوات الحساب', 'النتيجة النهائية', 'وحدة القياس']

/* لا نستخدم الرمز R للمحصلة: المحصلة دائماً F */
const groups: [string, string][] = [
  ['الرموز', 'F F₁ F₂ F₃ F′ M x d q q₁ q₂ n e K F⃗ → ≈'],
  ['العمليات', '7 8 9 ÷ × √ 4 5 6 + − ² 1 2 3 = / ^ 0 . ( ) < >'],
  ['الوحدات', 'N m cm C μC N·m²/C²'],
]
const ops = ['+', '−', '×', '÷', '=', '²', '√', '/', '^', '(', ')', '.']

function Panel({ w, set, theory, letter }: { w: string[]; set: (w: string[]) => void; theory: boolean; letter: string }) {
  const fields = theory ? ['مساحة عمل شخصية (اختيارية)'] : fieldLabels
  const offset = theory ? 1 : 0
  const [active, select] = useState(0)
  const [group, tab] = useState(0)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const history = useRef<string[][]>([])
  const change = (i: number, v: string) => {
    const next = w.slice()
    next[i + offset] = nums(v.replace(/[$\\]/g, ''))
    history.current.push(w)
    set(next)
  }
  function insert(s: string) {
    const input = refs.current[active]
    if (!input) return
    input.focus({ preventScroll: true })
    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? start
    const v = input.value
    let l = start, rr = end, txt = s, cursor = start + s.length
    if (s === 'left' || s === 'right') {
      const pos = s === 'left' ? Math.max(0, start - 1) : Math.min(v.length, end + 1)
      input.setSelectionRange(pos, pos)
      return
    }
    if (s === 'del') {
      l = l === rr ? Math.max(0, l - 1) : l
      txt = ''
      cursor = l
    }
    if (s === '√' || s === '^') {
      txt = s + '(' + v.slice(l, rr) + ')'
      cursor = start + 2 + (rr - l)
    }
    if (s === '/') {
      txt = (l === rr ? '' : '(' + v.slice(l, rr) + ')') + '/()'
      cursor = l + txt.length - 1
    }
    change(active, (v.slice(0, l) + txt + v.slice(rr)).slice(0, 220))
    requestAnimationFrame(() => input.setSelectionRange(cursor, cursor))
  }
  return (
    <div className="panel card">
      <h3>
        <PenLine /> مساحة الحل <span className="chip">{theory ? 'اختيار من متعدد' : `الفقرة ${letter}`}</span>
      </h3>
      <div className="fields">
        {fields.map((label, i) => {
          const value = w[i + offset] || ''
          return (
            <label key={i} className={(i === active ? 'active ' : '') + (i >= 3 ? 'small' : 'wide')}>
              {label}
              <div className="edit">
                <input
                  dir="ltr"
                  ref={(e) => { refs.current[i] = e }}
                  value={value}
                  maxLength={220}
                  onChange={(e) => change(i, e.target.value)}
                  onFocus={() => select(i)}
                  autoComplete="off"
                  onKeyDown={(e) => { if (e.key === 'Enter') refs.current[i + 1]?.focus() }}
                />
                {value && (
                  <div dir="ltr" className="render">
                    <MathView s={value} />
                  </div>
                )}
              </div>
            </label>
          )
        })}
      </div>
      <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
        <div className="kb-top">
          <Keyboard size={20} />
          {groups.map(([title], i) => (
            <button key={i} className={i === group ? 'on' : ''} onClick={() => tab(i)}>{title}</button>
          ))}
          <button style={{ marginInlineStart: 'auto' }} aria-label="تحريك المؤشر يميناً" onClick={() => insert('right')}><ChevronRight size={17} /></button>
          <button aria-label="تحريك المؤشر يساراً" onClick={() => insert('left')}><ChevronLeft size={17} /></button>
          <button aria-label="تراجع" onClick={() => { const old = history.current.pop(); if (old) { const next = old.slice(); if (theory) next[0] = w[0]; set(next) } }}><Undo2 size={18} /></button>
          <button aria-label="حذف" onClick={() => insert('del')}><Delete size={18} /></button>
        </div>
        <div dir="ltr" className="keys">
          {[...groups[group][1].split(' '), ...(group === 1 ? [] : ops)].map((s) => (
            <button key={s} onClick={() => insert(s)} aria-label={s}>
              {s === '/' ? <span className="fraction">▫<br />▫</span> : s === '^' ? <MathView s="x²" /> : s === '²' ? <sup>2</sup> : <MathView s={s} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const partDone = (x: Attempt, n: number, b: number) => {
  const w = x.work[n + '-' + b]
  return byN(n).kind === 'm' ? !!w?.[0] : !!w?.[3]?.trim()
}
export const unitsOf = (n: number) => (byN(n).kind === 'm' ? 1 : byN(n).parts.length)
export const answeredCount = (x: Attempt) =>
  questions.reduce((s, q) => s + Array.from({ length: unitsOf(q.n) }).filter((_, b) => partDone(x, q.n, b)).length, 0)

export default function Workspace({ x, save, submit, openLab }: { x: Attempt; save: (a: Attempt) => void; submit: () => void; openLab: (lesson: number) => void }) {
  const { q, b } = x
  const Q = questions[q]
  const id = Q.n + '-' + b
  const w = x.work[id] || []
  const set = (v: string[]) => save({ ...x, work: { ...x.work, [id]: v } })
  const go = (i: number) => { save({ ...x, q: i, b: 0 }); window.scrollTo(0, 0) }
  const count = answeredCount(x)
  const L = lessons[Q.lesson]
  const theory = Q.kind === 'm'
  const nav = (
    <div className="navbtns">
      <button disabled={!q} onClick={() => go(q - 1)}><ChevronRight size={17} />السابق</button>
      {q < questions.length - 1 ? (
        <button className="next" onClick={() => go(q + 1)}>التالي<ChevronLeft size={17} /></button>
      ) : (
        <button className="primary" onClick={submit}>تسليم الورقة</button>
      )}
    </div>
  )
  return (
    <main className="exam wrap">
      <div className="toolbar">
        <strong>{x.name}</strong>
        <span className="prog">
          تمت الإجابة عن {count} من {TOTAL_POINTS}
          <span className="meter"><i style={{ ['--w' as string]: `${(count / TOTAL_POINTS) * 100}%` }} /></span>
        </span>
        <button className="primary" onClick={submit}>تسليم الورقة <Send size={17} /></button>
      </div>

      {/* تبويبات: لكل مسألة تبويب مستقل، مجمّعة حسب الدرس */}
      <div className="lessons">
        {lessons.map((l, li) => (
          <div className="lesson" key={li} style={{ ['--lc' as string]: l.color }}>
            <h4>{l.name}</h4>
            <small>{l.unit}</small>
            <div className="row">
              {questions.map((qq, i) => {
                if (qq.lesson !== li) return null
                const total = unitsOf(qq.n)
                const done = Array.from({ length: total }).filter((_, bb) => partDone(x, qq.n, bb)).length
                return (
                  <button
                    key={qq.n}
                    className={`tab ${qq.kind === 'm' ? 'mcq' : ''} ${i === q ? 'current' : ''} ${done === total ? 'done' : done ? 'some' : ''}`}
                    onClick={() => go(i)}
                    aria-label={`${qq.kind === 'm' ? 'السؤال' : 'المسألة'} ${qq.n}، ${done} من ${total}`}
                    title={`${qq.kind === 'm' ? 'السؤال' : 'المسألة'} ${qq.n}`}
                  >
                    {qq.n}
                    {done === total && <span className="tick"><Check size={13} /></span>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="legend">
        <span><b /> مسألة حسابية</span>
        <span><b className="c" /> اختيار من متعدد</span>
        <span style={{ color: '#7ce6cc' }}>✓ مكتملة</span>
      </div>

      <div className="workgrid">
        <div className="card question">
          <h2>
            {theory ? <CircleDot color={L.color} /> : <Calculator color={L.color} />}
            {theory ? 'السؤال' : 'المسألة'} {Q.n}
            <span className="chip">{Q.level}</span>
          </h2>
          <p><Rich s={Q.intro} /></p>
          {Q.table && (
            <div className="scroll">
              <table style={{ textAlign: 'center' }}>
                <thead><tr>{Q.table[0].map((h) => <th key={h} className="ltr">{h}</th>)}</tr></thead>
                <tbody>
                  {Q.table.slice(1).map((row, i) => (
                    <tr key={i}>
                      {row.map((c, j) => (
                        <td key={j} className="ltr">{j === 0 ? <MathView s={c} /> : <MathView s={c} />}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Diagram n={Q.n} />
          {!theory && (
            <div className="branches" style={{ gridTemplateColumns: `repeat(${Q.parts.length},1fr)` }}>
              {Q.parts.map((_, j) => (
                <button key={j} className={`${b === j ? 'current' : ''} ${partDone(x, Q.n, j) ? 'done' : ''}`} onClick={() => save({ ...x, b: j })}>
                  {letters[j]} {partDone(x, Q.n, j) && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
          {!theory && <p><Rich s={Q.parts[b]} /></p>}
          {theory &&
            Q.options?.map((o, i) => (
              <button className={'option ' + (w[0] === abc[i] ? 'selected' : '')} key={i} onClick={() => set([abc[i], w[1] || ''])}>
                <b>{letters[i]}</b>
                <span><Rich s={o} /></span>
                {w[0] === abc[i] && <Check className="mr-auto" size={18} />}
              </button>
            ))}
          <button className="mini-lab-link" onClick={() => openLab(Q.lesson)}>
            <FlaskConical size={17} /> افتح مختبر «{L.name}» للتجربة والفهم
          </button>
          {nav}
        </div>
        <Panel key={id} w={w} set={set} theory={theory} letter={letters[b]} />
      </div>
    </main>
  )
}
