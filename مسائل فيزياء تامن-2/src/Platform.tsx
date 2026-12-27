import { useRef, useState } from 'react'
import { Delete, Undo2, Keyboard, PenLine, Check, ChevronLeft, ChevronRight, Printer, Lightbulb, FlaskConical, BookOpen, Lock } from 'lucide-react'
import { problems, lessons, type Problem } from './data'
import { M, Inline, Rich } from './rich'
import { Diagram } from './Diagrams'
import { Lab } from './Labs'
import { Pips, ProblemNav, toTex, letters } from './ui'

export type Work = Record<string, string[]>

const groups: [string, string][] = [
  ['الرموز', 'F F₁ F₂ F₃ F′ F_H F_b q₁ q₂ d d₁ d₂ x K L L₁ L₂ S e n μ'],
  ['العمليات', '7 8 9 ÷ × √ 4 5 6 + − ² 1 2 3 = / ^ 0 . ( ) < >'],
  ['الوحدات', 'N m cm C μC N·m²/C²'],
]
const ops = ['+', '−', '×', '÷', '=', '²', '√', '/', '^', '(', ')', '.']
const fieldNames = ['القانون والتعويض والخطوات', 'الناتج النهائي مع الوحدة']

export function ProblemBody({ p, solved = false, part, setPart }: { p: Problem; solved?: boolean; part?: number; setPart?: (n: number) => void }) {
  return (
    <>
      <div className="qhead">
        <h2><span className="bigno">{p.id}</span> المسألة {p.id}</h2>
        <Pips n={p.level} name={p.levelName} />
      </div>
      <h3 className="qtitle">{p.title}</h3>
      <Rich s={p.intro} />
      <Diagram id={p.id} solved={solved} />
      <ol className="parts">
        {p.parts.map((t, j) => (
          <li key={j}>
            <button type="button" className={'partBtn ' + (part === j ? 'sel' : '')} onClick={() => setPart?.(j)} disabled={!setPart}>
              <b>{letters[j]}</b>
              <span className="ptxt"><Inline s={t} /></span>
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

function Panel({ pid, part, w, set }: { pid: number; part: number; w: string[]; set: (w: string[]) => void }) {
  const [active, select] = useState(0)
  const [group, tab] = useState(1)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const history = useRef<string[][]>([])
  const change = (i: number, v: string) => {
    const next = [w[0] || '', w[1] || '']
    next[i] = v.replace(/[$\\]/g, '')
    history.current.push([w[0] || '', w[1] || ''])
    set(next)
  }
  function insert(s: string) {
    const input = refs.current[active]
    if (!input) return
    input.focus({ preventScroll: true })
    const start = input.selectionStart ?? 0, end = input.selectionEnd ?? start
    const v = input.value
    let l = start, r = end, txt = s, cursor = start + s.length
    if (s === 'left' || s === 'right') {
      const pos = s === 'left' ? Math.max(0, start - 1) : Math.min(v.length, end + 1)
      input.setSelectionRange(pos, pos)
      return
    }
    if (s === 'del') { l = l === r ? Math.max(0, l - 1) : l; txt = ''; cursor = l }
    if (s === '√' || s === '^') { txt = s + '(' + v.slice(l, r) + ')'; cursor = start + 2 + (r - l) }
    if (s === '/') { txt = (l === r ? '' : '(' + v.slice(l, r) + ')') + '/()'; cursor = l + txt.length - 1 }
    change(active, (v.slice(0, l) + txt + v.slice(r)).slice(0, 220))
    requestAnimationFrame(() => input.setSelectionRange(cursor, cursor))
  }
  return (
    <div className="card panel">
      <h3><PenLine /> مساحة الحل <span className="chip">الفرع {letters[part]}</span></h3>
      <div className="fields" key={pid + '-' + part}>
        {fieldNames.map((label, i) => {
          const value = w[i] || ''
          return (
            <label key={i} className={'fld ' + (i === active ? 'active' : '')}>
              {label}
              <div className="edit">
                <input dir="ltr" ref={(e) => { refs.current[i] = e }} value={value} maxLength={220} onChange={(e) => change(i, e.target.value)} onFocus={() => select(i)} autoComplete="off" placeholder={i ? 'مثال: 75 N' : 'F = F₁ + F₂ = …'} onKeyDown={(e) => { if (e.key === 'Enter') refs.current[i + 1]?.focus() }} />
                {value && <div className="render" dir="ltr"><M s={toTex(value)} /></div>}
              </div>
            </label>
          )
        })}
      </div>
      <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
        <div className="ktabs">
          <Keyboard size={20} />
          {groups.map(([title], i) => <button key={i} className={i === group ? 'on' : ''} onClick={() => tab(i)}>{title}</button>)}
          <button className="mr-auto" aria-label="تحريك المؤشر يميناً" onClick={() => insert('right')}><ChevronRight size={17} /></button>
          <button aria-label="تحريك المؤشر يساراً" onClick={() => insert('left')}><ChevronLeft size={17} /></button>
          <button aria-label="تراجع" onClick={() => { const old = history.current.pop(); if (old) set(old) }}><Undo2 size={18} /></button>
          <button aria-label="حذف" onClick={() => insert('del')}><Delete size={18} /></button>
        </div>
        <div dir="ltr" className="keys">
          {[...groups[group][1].split(' '), ...(group === 1 ? [] : ops)].map((s, i) => (
            <button key={s + i} onClick={() => insert(s)} aria-label={s}>
              {s === '/' ? <span className="fraction">▫<br />▫</span> : s === '^' ? <M s="x^{\square}" /> : s === '²' ? <M s="x^2" /> : <M s={toTex(s)} />}
            </button>
          ))}
        </div>
      </div>
      <p className="hintline">تُحفظ إجاباتك تلقائياً على هذا الجهاز. الحلول النموذجية في منطقة المعلم فقط.</p>
    </div>
  )
}

export function Enrich({ p, preset, unlocked = false }: { p: Problem; preset: Record<string, any>; unlocked?: boolean }) {
  const [tab, setTab] = useState(0)
  const [shown, setShown] = useState(0)
  const L = lessons[p.lesson]
  return (
    <section className={'card enrich c-' + L.color}>
      <h2><span className="sticker">ركن الإثراء</span> {L.name}</h2>
      <div className="seg">
        <button className={tab === 0 ? 'on' : ''} onClick={() => setTab(0)}><Lightbulb size={16} /> تلميحات المدرب</button>
        <button className={tab === 1 ? 'on' : ''} onClick={() => setTab(1)}><BookOpen size={16} /> دليل الدرس</button>
        <button className={tab === 2 ? 'on' : ''} onClick={() => setTab(2)}><FlaskConical size={16} /> المختبر التفاعلي</button>
      </div>
      {tab === 0 && (
        <div className="hints">
          {p.hints.slice(0, shown).map((h, i) => (
            <div className="hint" key={i}><span className="hno">{i + 1}</span><span><Inline s={h} /></span></div>
          ))}
          {shown < p.hints.length ? (
            <button className="primary" onClick={() => setShown(shown + 1)}><Lightbulb size={17} /> {shown ? 'تلميح إضافي' : 'اطلب تلميحاً من المدرب'}</button>
          ) : (
            <p className="lockline"><Lock size={15} /> انتهت التلميحات — {unlocked ? 'الحل الكامل أدناه.' : 'الحل الكامل في منطقة المعلم.'}</p>
          )}
        </div>
      )}
      {tab === 1 && (
        <div className="cards4">
          {L.cards.map((c, i) => (
            <div className="mini" key={i}><h4>{c.t}</h4><p><Inline s={c.b} /></p></div>
          ))}
        </div>
      )}
      {tab === 2 && (
        <>
          <p className="labIntro">حرّك المنزلقات وراقب كيف تتغير الرسوم والنتائج لحظياً — {unlocked ? 'القيم هنا مضبوطة على معطيات المسألة.' : 'جرّب قيمك الخاصة لتفهم الفكرة.'}</p>
          <Lab key={p.id + '-' + (unlocked ? 't' : 's')} lesson={p.lesson} preset={preset} />
        </>
      )}
    </section>
  )
}

/** قيم مختلفة عن معطيات المسائل حتى لا يكشف المختبر الحل أمام الطالب */
export function studentPreset(p: Problem): Record<string, any> {
  const k = p.lab.kind
  switch (k) {
    case 'line': return { kind: 'line', f1: 20, f2: 35, s: 5, same: true }
    case 'quad': return { kind: 'quad', r: 30, l: 0, u: 40, d: 0 }
    case 'beam': return p.lab.mode === 'opp' ? { kind: 'beam', mode: 'opp', d: 40, f1: 250, f2: 100 } : { kind: 'beam', mode: 'same', d: 80, f1: 10, f2: 30 }
    case 'beam3': return { kind: 'beam3', f1: 20, f2: 10, f3: 40, x2: 30, x3: 90 }
    case 'electrons': return { kind: 'electrons', m: 6.4, exp: -8 }
    case 'coulomb': return { kind: 'coulomb', q1: 1, q2: 3, d: 0.2 }
    case 'change': return { kind: 'change', f0: 1, m1: 3, m2: 2, md: 2 }
    case 'three': return { kind: 'three', qa: 1, qb: 2, qc: -3, ab: 0.2, bc: 0.2 }
    default: return { kind: k }
  }
}

export function answered(work: Work, pid: number, part: number) {
  const w = work[pid + '-' + part]
  return !!(w && (w[0]?.trim() || w[1]?.trim()))
}

export default function Platform({ name, work, save, pid, go, print }: { name: string; work: Work; save: (w: Work) => void; pid: number; go: (n: number) => void; print: () => void }) {
  const p = problems[pid - 1]
  const [part, setPart] = useState(0)
  const total = problems.reduce((s, q) => s + q.parts.length, 0)
  const count = problems.reduce((s, q) => s + q.parts.map((_, j) => answered(work, q.id, j)).filter(Boolean).length, 0)
  const status = (n: number): 0 | 1 | 2 => {
    const q = problems[n - 1]
    const c = q.parts.filter((_, j) => answered(work, n, j)).length
    return c === q.parts.length ? 2 : c ? 1 : 0
  }
  const chosen = Math.min(part, p.parts.length - 1)
  const move = (n: number) => { setPart(0); go(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const nav = (
    <div className="qnav">
      <button disabled={pid === 1} onClick={() => move(pid - 1)}><ChevronRight size={17} /> السابقة</button>
      <button className="next" disabled={pid === problems.length} onClick={() => move(pid + 1)}>التالية <ChevronLeft size={17} /></button>
    </div>
  )
  return (
    <main className="exam wrap">
      <div className="toolbar">
        <strong>{name}</strong>
        <span className="chip">تمت الإجابة عن {count} من {total} فرعاً</span>
        <button onClick={print}><Printer size={17} /> طباعة ورقة المسائل</button>
      </div>
      <ProblemNav cur={pid} set={move} done={status} />
      <div className="workgrid">
        <div className={'card question c-' + lessons[p.lesson].color}>
          <ProblemBody p={p} part={chosen} setPart={setPart} />
          <div className="desktopNav">{nav}</div>
        </div>
        <Panel key={pid} pid={pid} part={chosen} w={work[pid + '-' + chosen] || []} set={(w) => save({ ...work, [pid + '-' + chosen]: w })} />
      </div>
      <div className="mobileNav">{nav}</div>
      <Enrich p={p} preset={studentPreset(p)} />
      {answered(work, pid, chosen) && <p className="okline"><Check size={16} /> تم حفظ إجابتك للفرع {letters[chosen]}</p>}
    </main>
  )
}
