import katex from 'katex'
import { Fragment } from 'react'

export function renderTexHtml(tex: string): string {
  try {
    return katex.renderToString(tex, {
      throwOnError: false,
      strict: false,
      output: 'html',
    })
  } catch {
    return tex
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }
}

export function katexIslandHtml(tex: string, block = false): string {
  const html = renderTexHtml(tex)
  return (block ? '<span class="mth-block">' : '<span class="mth" dir="ltr">') + html + '</span>'
}

export function fmtHtml(s: string | null | undefined): string {
  if (s == null) return ''
  const parts = String(s).split(/⟦([\s\S]*?)⟧/g)
  let out = ''
  for (let i = 0; i < parts.length; i++) {
    out +=
      i % 2 === 1
        ? katexIslandHtml(parts[i])
        : parts[i]
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/\n/g, '<br>')
  }
  return out
}

export function K({ t, block = false }: { t: string | number; block?: boolean }) {
  const html = renderTexHtml(String(t))
  return (
    <span
      className={block ? 'mth-block' : 'mth'}
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/**
 * Renders mixed Arabic text where ⟦LaTeX⟧ islands are rendered with KaTeX in LTR isolation.
 */
export function Rich({ text }: { text: string | null | undefined }) {
  if (!text) return null
  const parts = String(text).split(/⟦([\s\S]*?)⟧/g)
  return (
    <>
      {parts.map((chunk, i) => {
        if (i % 2 === 1) {
          return <K key={i} t={chunk} />
        }
        if (!chunk.includes('\n')) return <Fragment key={i}>{chunk}</Fragment>
        const lines = chunk.split('\n')
        return (
          <Fragment key={i}>
            {lines.map((line, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </Fragment>
        )
      })}
    </>
  )
}

export function texPlain(t: string): string {
  let s = String(t)
  s = s.replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})*)\}/g, '√($1)')
  s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
  s = s
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\neq/g, '≠')
    .replace(/\\Rightarrow/g, '⟸')
    .replace(/\\approx/g, '≈')
    .replace(/\^\{\\circ\}/g, '°')
    .replace(/\\circ/g, '°')
    .replace(/\\mathrm\{([^{}]*)\}/g, '$1')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\vec\{([^{}]*)\}/g, '$1')
    .replace(/\\overrightarrow\{([^{}]*)\}/g, '$1')
    .replace(/\\[,;!/]/g, ' ')
    .replace(/\\\\/g, '\n')
  s = s
    .replace(/\^\{2\}/g, '²')
    .replace(/\^\{3\}/g, '³')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^\{([^{}]*)\}/g, '^$1')
    .replace(/_\{([^{}]*)\}/g, '$1')
  s = s.replace(/[{}\\]/g, '')
  return s.replace(/\s+/g, ' ').trim()
}

export function plain(s: string | null | undefined): string {
  if (s == null) return ''
  return String(s)
    .split(/⟦([\s\S]*?)⟧/g)
    .map((p, i) => (i % 2 === 1 ? texPlain(p) : p))
    .join('')
    .replace(/<br>/g, '\n')
}
