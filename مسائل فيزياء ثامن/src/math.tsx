import katex from 'katex'
import './katex-lite.css'
import { Fragment, type ReactNode } from 'react'

/** يضبط الوحدات داخل المعادلات: N, cm, m, C, μC … لتظهر بخط مستقيم */
function norm(t: string) {
  return t
    .replace(/\\ N\.m\^2\/C\^2/g, '\\ \\mathrm{N\\cdot m^2/C^2}')
    .replace(/\\mu\s*C\b/g, '\\mu\\mathrm{C}')
    .replace(/\\ (cm|N|m|C)(?![A-Za-z])/g, '\\ \\mathrm{$1}')
}

export function render(tex: string, display = false) {
  try {
    return katex.renderToString(norm(tex), { displayMode: display, throwOnError: false, strict: 'ignore', output: 'html' })
  } catch {
    return tex
  }
}

/** صيغة رياضية مضمّنة – دائماً من اليسار إلى اليمين */
export function M({ t }: { t: string }) {
  return <bdi className="fx" dir="ltr" dangerouslySetInnerHTML={{ __html: render(t) }} />
}
/** معادلة في سطر مستقل */
export function D({ t }: { t: string }) {
  return <div className="fxd" dir="ltr" dangerouslySetInnerHTML={{ __html: render(t, true) }} />
}
/** رقم بخط KaTeX */
export function Num({ v }: { v: string | number }) {
  return <bdi className="num" dir="ltr">{v}</bdi>
}

export function Inline({ s }: { s: string }): ReactNode {
  const parts = s.split(/(\\\(.*?\\\))/gs)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('\\(') ? <M key={i} t={p.slice(2, -2)} /> : <Fragment key={i}>{p.split(/(\*\*.*?\*\*)/g).map((q, k) => (q.startsWith('**') ? <strong key={k}>{q.slice(2, -2)}</strong> : q))}</Fragment>,
      )}
    </>
  )
}

/** نص غني: فقرات، \[ \] معادلات، \( \) مضمّنة، قوائم "- "، جداول "|" */
export function Rich({ s }: { s: string }) {
  const blocks = s.trim().split(/\n\s*\n/)
  return (
    <>
      {blocks.map((b, i) => {
        const t = b.trim()
        if (t.startsWith('\\[')) {
          return (
            <Fragment key={i}>
              {t.split(/(\\\[[\s\S]*?\\\])/g).filter((x) => x.trim()).map((x, k) => (x.startsWith('\\[') ? <D key={k} t={x.slice(2, -2).trim()} /> : <p key={k}><Inline s={x.trim()} /></p>))}
            </Fragment>
          )
        }
        if (t.startsWith('|')) {
          const rows = t.split('\n').filter((r) => !/^\|\s*-/.test(r)).map((r) => r.trim().replace(/^\||\|$/g, '').split('|'))
          return (
            <div className="scroll" key={i}>
              <table>
                <thead><tr>{rows[0].map((c, k) => <th key={k}><Inline s={c.trim()} /></th>)}</tr></thead>
                <tbody>{rows.slice(1).map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}><Inline s={c.trim()} /></td>)}</tr>)}</tbody>
              </table>
            </div>
          )
        }
        if (t.startsWith('- ')) {
          return <ul key={i}>{t.split('\n').map((l, k) => <li key={k}><Inline s={l.replace(/^- /, '')} /></li>)}</ul>
        }
        if (t.includes('\\[')) {
          return (
            <Fragment key={i}>
              {t.split(/(\\\[[\s\S]*?\\\])/g).filter((x) => x.trim()).map((x, k) => (x.startsWith('\\[') ? <D key={k} t={x.slice(2, -2).trim()} /> : <p key={k}><Inline s={x.trim()} /></p>))}
            </Fragment>
          )
        }
        return <p key={i}><Inline s={t} /></p>
      })}
    </>
  )
}

export const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d
  return String(Object.is(r, -0) ? 0 : r)
}
