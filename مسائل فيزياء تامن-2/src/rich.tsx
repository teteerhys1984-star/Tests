import { useMemo, type ReactNode } from 'react'
import katex from 'katex'

/** معالجة بسيطة: الوحدات بخط مستقيم (رمزية) بدل المائل */
export function prep(t: string) {
  return t
    .replace(/N\\cdot m\^2\/C\^2/g, '\\mathrm{N\\cdot m^2/C^2}')
    .replace(/\\mu\s*C(?![A-Za-z])/g, '\\mu\\mathrm{C}')
    .replace(/\\,(cm|N|m|C)(?![A-Za-z])/g, '\\,\\mathrm{$1}')
}

export function tex(s: string, display = false) {
  try {
    return katex.renderToString(prep(s), { displayMode: display, throwOnError: false, strict: false, output: 'html' })
  } catch {
    return s
  }
}

/** صيغة رياضية مضمّنة – دائماً من اليسار إلى اليمين */
export function M({ s, display = false }: { s: string; display?: boolean }) {
  const html = useMemo(() => tex(s, display), [s, display])
  if (display) return <div className="math-block" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
  return <span className="math" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
}

/** نص عربي يحتوي صيغاً بين \( \) */
export function Inline({ s }: { s: string }) {
  const parts = s.split(/\\\((.+?)\\\)/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <M key={i} s={p} />
        ) : (
          <span key={i}>
            {p.split('**').map((t, j) => (j % 2 ? <strong key={j}>{t}</strong> : t))}
          </span>
        ),
      )}
    </>
  )
}

/**
 * مصيّر مبسّط للنصوص الغنية:
 *  \[ ... \]  معادلة مستقلة      |a|b|  جدول (السطر الأول رأس)
 *  ## عنوان   > ملاحظة/نتيجة     "1. ..." عنوان خطوة      - نقطة
 */
export function Rich({ s }: { s: string }) {
  const lines = s.split('\n').map((l) => l.trim())
  const out: ReactNode[] = []
  let table: string[][] = []
  let list: string[] = []
  const flush = () => {
    if (table.length) {
      const [head, ...rows] = table
      out.push(
        <div className="scroll" key={'t' + out.length}>
          <table className="tbl">
            <thead>
              <tr>{head.map((c, i) => <th key={i}><Inline s={c} /></th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j}><Inline s={c} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      table = []
    }
    if (list.length) {
      out.push(
        <ul className="bul" key={'l' + out.length}>
          {list.map((c, i) => <li key={i}><Inline s={c} /></li>)}
        </ul>,
      )
      list = []
    }
  }
  for (const l of lines) {
    if (!l) continue
    if (l.startsWith('|')) {
      if (list.length) flush()
      table.push(l.split('|').slice(1, -1).map((c) => c.trim()))
      continue
    }
    if (l.startsWith('- ')) {
      if (table.length) flush()
      list.push(l.slice(2))
      continue
    }
    flush()
    const key = out.length
    if (l.startsWith('\\[')) out.push(<M key={key} display s={l.replace(/^\\\[/, '').replace(/\\\]$/, '').trim()} />)
    else if (l.startsWith('## ')) out.push(<h4 className="sub" key={key}><Inline s={l.slice(3)} /></h4>)
    else if (l.startsWith('> ')) out.push(<div className="note" key={key}><Inline s={l.slice(2)} /></div>)
    else if (/^\d+\.\s/.test(l)) out.push(<p className="stepTitle" key={key}><span className="stepNo">{l.match(/^\d+/)![0]}</span><span><Inline s={l.replace(/^\d+\.\s/, '')} /></span></p>)
    else out.push(<p key={key}><Inline s={l} /></p>)
  }
  flush()
  return <div className="rich">{out}</div>
}
