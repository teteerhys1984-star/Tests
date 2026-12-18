import { useRef, useState } from 'react'
import type { Branch, GeoAns, MathAns, Seg } from '../lib/types'
import { emptyGeo } from '../lib/types'
import { Rich, Tex, ltr } from './Tex'
import { GridFig, Poly, type PolySpec } from './figures'

const LETTERS = ['A', 'B', 'C', 'D']
const hasAr = (s: string) => /[\u0600-\u06FF]/.test(s)
export const optText = (s: string) => {
  const t = s.replace(/\$/g, '')
  return hasAr(t) ? t : ltr(t)
}

/* ───────────── multiple choice ───────────── */
export function Mcq({ o, v, set }: { o: string[]; v?: number; set: (n: number) => void }) {
  return (
    <div className="mcq" role="radiogroup">
      {o.map((t, i) => (
        <button key={i} type="button" role="radio" aria-checked={v === i} className={'mcq-opt' + (v === i ? ' on' : '')} onClick={() => set(i)}>
          <span className="mcq-l" dir="ltr">{LETTERS[i]}</span>
          <Rich t={t} className="mcq-t" />
        </button>
      ))}
    </div>
  )
}

/* ───────────── structured fill-in with drop-downs ───────────── */
export function Cloze({ s, v, set }: { s: Seg[]; v: string[]; set: (a: string[]) => void }) {
  const upd = (i: number, val: string) => {
    const a = [...v]
    while (a.length <= i) a.push('')
    a[i] = val
    set(a)
  }
  // split into display lines; purely mathematical lines are laid out left-to-right
  type Item = { seg: Seg; bi: number }
  const lines: Item[][] = [[]]
  let bi = -1
  for (const seg of s) {
    if (typeof seg === 'string') {
      seg.split('\n').forEach((part, k) => {
        if (k > 0) lines.push([])
        if (part) lines[lines.length - 1].push({ seg: part, bi: -1 })
      })
    } else {
      bi++
      lines[lines.length - 1].push({ seg, bi })
    }
  }
  return (
    <div className="cloze">
      {lines
        .filter((l) => l.length)
        .map((line, li) => {
          const ltrLine = !line.some((it) => typeof it.seg === 'string' && hasAr(it.seg))
          return (
            <div key={li} className={'cl' + (ltrLine ? ' ltr' : '')} dir={ltrLine ? 'ltr' : undefined}>
              {line.map(({ seg, bi: idx }, i) => {
                if (typeof seg === 'string') return <Rich key={i} t={seg} />
                if (seg.k === 'sel')
                  return (
                    <select key={i} className={'blank sel' + (seg.o.every((o) => o.length <= 3) ? ' short' : '')} value={v[idx] ?? ''} onChange={(e) => upd(idx, e.target.value)} aria-label={'فراغ ' + (idx + 1)} dir="rtl">
                      <option value="">اختاري…</option>
                      {seg.o.map((o, j) => (
                        <option key={j} value={String(j)}>{optText(o)}</option>
                      ))}
                    </select>
                  )
                return (
                  <span key={i} className="numwrap" dir="ltr">
                    <input
                      className="blank num"
                      dir="ltr"
                      inputMode="text"
                      autoComplete="off"
                      style={{ width: (seg.w ?? 5) + 'ch' }}
                      value={v[idx] ?? ''}
                      onChange={(e) => upd(idx, e.target.value)}
                      aria-label={'فراغ ' + (idx + 1)}
                    />
                    {seg.u && <span className="unit">{seg.u}</span>}
                  </span>
                )
              })}
            </div>
          )
        })}
    </div>
  )
}

/* ───────────── structured math editor ───────────── */
const SYMS = ['+', '−', '×', '÷', '(', ')', '=', '/', '^', '<', '>', '≤', '≥', '≠']
const UNITS = ['cm', 'm', 'km', 'kg', 'g']

export function MathEditor({ b, v, set }: { b: Branch; v: MathAns[]; set: (a: MathAns[]) => void }) {
  const active = useRef<{ el: HTMLInputElement; cb: (s: string) => void } | null>(null)
  const parts = b.i.t === 'math' ? b.i.p : []
  const get = (pi: number): MathAns => v[pi] ?? { rows: Array(parts[pi].rows).fill(''), fin: '' }
  const upd = (pi: number, f: (m: MathAns) => MathAns) => {
    const a = [...v]
    for (let i = 0; i < parts.length; i++) if (!a[i]) a[i] = { rows: Array(parts[i].rows).fill(''), fin: '' }
    a[pi] = f(get(pi))
    set(a)
  }
  const insert = (sym: string) => {
    const cur = active.current
    if (!cur) return
    const { el, cb } = cur
    const s = el.selectionStart ?? el.value.length
    const e = el.selectionEnd ?? el.value.length
    const text = el.value.slice(0, s) + sym + el.value.slice(e)
    cb(text)
    const pos = s + sym.length
    setTimeout(() => {
      el.focus()
      try {
        el.setSelectionRange(pos, pos)
      } catch {
        /* ignore */
      }
    }, 0)
  }
  const field = (val: string, cb: (s: string) => void, ph: string, cls = '') => (
    <div className={'mrow ' + cls}>
      <input
        dir="ltr"
        className="minput"
        placeholder={ph}
        value={val}
        autoComplete="off"
        onFocus={(e) => (active.current = { el: e.currentTarget, cb })}
        onChange={(e) => cb(e.target.value)}
      />
      {val.trim() && (
        <div className="mprev" aria-hidden>
          <Tex m={val} />
        </div>
      )}
    </div>
  )
  return (
    <div className="meditor">
      <div className="mtool" role="toolbar" aria-label="رموز رياضية">
        {SYMS.map((s) => (
          <button key={s} type="button" className="msym" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(s)}>
            <span dir="ltr">{s}</span>
          </button>
        ))}
        <span className="msep" />
        {UNITS.map((s) => (
          <button key={s} type="button" className="msym unit" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(' ' + s)}>
            <span dir="ltr">{s}</span>
          </button>
        ))}
      </div>
      {parts.map((p, pi) => {
        const m = get(pi)
        return (
          <div key={pi} className="mpart">
            {p.q && (
              <div className="mq">
                <Rich t={p.q} />
              </div>
            )}
            <div className="mlabel">خطوات الحل</div>
            {Array.from({ length: p.rows }, (_, ri) => (
              <div key={ri} className="mstep">
                <span className="mnum">{ri + 1}</span>
                {field(m.rows[ri] ?? '', (s) => upd(pi, (x) => ({ ...x, rows: Object.assign([...x.rows], { [ri]: s }) })), 'اكتبي الخطوة هنا')}
              </div>
            ))}
            <div className="mlabel">الجواب النهائي</div>
            <div className="mstep fin">
              <span className="mnum">=</span>
              {field(m.fin, (s) => upd(pi, (x) => ({ ...x, fin: s })), p.u ? 'العدد مع الوحدة' : 'الجواب', 'finrow')}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ───────────── ordering ───────────── */
export function Order({ o, v, set }: { o: string[]; v: number[]; set: (a: number[]) => void }) {
  return (
    <div className="order">
      <div className="order-slots" aria-label="الترتيب الذي اخترتِه">
        {o.map((_, i) => (
          <div key={i} className={'slot' + (v[i] !== undefined ? ' full' : '')}>
            <span className="slot-n">{i + 1}</span>
            {v[i] !== undefined ? <Rich t={o[v[i]]} /> : <span className="slot-e">—</span>}
          </div>
        ))}
      </div>
      <div className="order-pool">
        {o.map((t, i) => (
          <button key={i} type="button" className="chip" disabled={v.includes(i)} onClick={() => set([...v, i])}>
            <Rich t={t} />
          </button>
        ))}
      </div>
      <div className="order-act">
        <button type="button" className="btn ghost sm" onClick={() => set(v.slice(0, -1))} disabled={!v.length}>تراجع</button>
        <button type="button" className="btn ghost sm" onClick={() => set([])} disabled={!v.length}>مسح الترتيب</button>
      </div>
    </div>
  )
}

/* ───────────── interactive geometry ───────────── */
type ToolKey = 'point' | 'equal' | 'p1' | 'p2' | 'right' | 'segment'
const toggle = (a: string[], x: string) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x])

export function GeoInput({ b, v, set }: { b: Branch; v: GeoAns | undefined; set: (a: GeoAns) => void }) {
  const inp = b.i.t === 'geo' ? b.i : { t: 'geo' as const, tools: ['point' as const], key: {}, labels: undefined }
  const g = v ?? emptyGeo()
  const buttons: { k: ToolKey; t: string; icon: string }[] = []
  if (inp.tools.includes('point')) buttons.push({ k: 'point', t: 'نقطة', icon: '●' })
  if (inp.tools.includes('equal')) buttons.push({ k: 'equal', t: 'علامة تساوي أطوال', icon: '┼' })
  if (inp.tools.includes('par')) {
    buttons.push({ k: 'p1', t: 'علامة توازٍ (سهم)', icon: '›' })
    buttons.push({ k: 'p2', t: 'علامة توازٍ (سهمان)', icon: '››' })
  }
  if (inp.tools.includes('right')) buttons.push({ k: 'right', t: 'زاوية قائمة', icon: '∟' })
  if (inp.tools.includes('segment')) buttons.push({ k: 'segment', t: 'قطعة مستقيمة', icon: '╱' })
  const [tool, setTool] = useState<ToolKey>(buttons[0].k)
  const [pending, setPending] = useState<string | null>(null)
  const fig = b.fig!
  const onSide = (id: string) => {
    if (tool === 'equal') set({ ...g, eq: toggle(g.eq, id) })
    else if (tool === 'p1') set({ ...g, p1: toggle(g.p1, id), p2: g.p2.filter((x) => x !== id) })
    else if (tool === 'p2') set({ ...g, p2: toggle(g.p2, id), p1: g.p1.filter((x) => x !== id) })
  }
  const onVertex = (n: string) => {
    if (tool === 'right') set({ ...g, right: toggle(g.right, n) })
    else if (tool === 'segment') {
      if (!pending) setPending(n)
      else if (pending === n) setPending(null)
      else {
        set({ ...g, segs: toggle(g.segs, [pending, n].sort().join('')) })
        setPending(null)
      }
    }
  }
  const interTool = tool === 'point' ? null : tool
  return (
    <div className="geo">
      {buttons.length > 1 || tool !== 'point' ? (
        <div className="gtools" role="toolbar" aria-label="أدوات الرسم">
          {buttons.map((t) => (
            <button key={t.k} type="button" className={'gtool' + (tool === t.k ? ' on' : '')} onClick={() => { setTool(t.k); setPending(null) }}>
              <span className="gico" dir="ltr">{t.icon}</span> {t.t}
            </button>
          ))}
          <button type="button" className="gtool clear" onClick={() => { set(emptyGeo()); setPending(null) }}>مسح علاماتي</button>
        </div>
      ) : (
        <div className="gtools">
          <span className="ghint">اضغطي على نقطة التقاطع المناسبة في الشبكة.</span>
          <button type="button" className="gtool clear" onClick={() => set(emptyGeo())}>مسح</button>
        </div>
      )}
      {inp.tools.includes('label') && inp.labels && (
        <div className="glabels">
          <span>اسم النقطة:</span>
          {inp.labels.map((l) => (
            <button key={l} type="button" className={'chip sm' + (g.lab === l ? ' on' : '')} onClick={() => set({ ...g, lab: g.lab === l ? null : l })}>
              <span dir="ltr">{l}</span>
            </button>
          ))}
        </div>
      )}
      {tool === 'segment' && pending && <div className="ghint">اخترتِ الرأس <b dir="ltr">{pending}</b>، اختاري الرأس الثاني.</div>}
      <div className="figbox">
        {fig.id === 'grid' ? (
          <GridFig mx={fig.mx} my={fig.my} pts={fig.pts} segs={fig.segs} mine={g.pt} lab={g.lab} pick={(p) => set({ ...g, pt: g.pt && g.pt[0] === p[0] && g.pt[1] === p[1] ? null : p })} />
        ) : (
          <Poly spec={fig.spec as PolySpec} inter={{ tool: interTool, marks: g, onSide, onVertex }} />
        )}
      </div>
    </div>
  )
}
