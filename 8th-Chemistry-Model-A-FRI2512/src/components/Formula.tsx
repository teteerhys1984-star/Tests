import { Fragment, memo } from 'react'
import katex from 'katex'
import 'katex/contrib/mhchem'
import { ceToText, richToText, typedToTex } from '../lib/chem'
import type { WordEquationData } from '../exam/types'
import { cn } from '../utils/cn'

const cache = new Map<string, string>()
function render(tex: string): string {
  let html = cache.get(tex)
  if (html === undefined) {
    html = katex.renderToString(tex, { throwOnError: false, strict: false, output: 'html' })
    cache.set(tex, html)
  }
  return html
}

function Tex({ tex, label, className }: { tex: string; label: string; className?: string }) {
  return (
    <span dir="ltr" role="img" aria-label={label} className={cn('formula', className)}>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: render(tex) }} />
    </span>
  )
}

/** صيغة أو معادلة كيميائية بمصدر mhchem، معزولة من اليسار إلى اليمين */
export const Formula = memo(function Formula({ ce, className }: { ce: string; className?: string }) {
  return <Tex tex={`\\ce{${ce}}`} label={ceToText(ce)} className={className} />
})

/** نص عربي فيه صيغ بين ⟦ ⟧ */
export const Rich = memo(function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(و?⟦.+?⟧[.،؛:؟)]?)/g).map((piece, index) => {
        const match = /^(و?)⟦(.+?)⟧([.،؛:؟)]?)$/.exec(piece)
        if (!match) return <Fragment key={index}>{piece}</Fragment>
        const [, before, body, after] = match
        return (
          <span key={index} className="whitespace-nowrap">
            {before}
            {body.startsWith('$') ? (
              <Tex tex={body.slice(1, -1)} label={richToText(`⟦${body}⟧`)} />
            ) : body.startsWith('#') ? (
              <bdi dir="ltr">{body.slice(1)}</bdi>
            ) : (
              <Formula ce={body} />
            )}
            {after}
          </span>
        )
      })}
    </>
  )
})

/** ما كتبه الطالب في حقل صيغة، معروضاً بتنضيد KaTeX إن كان صالحاً للعرض */
export function Typed({ text }: { text: string }) {
  const tex = typedToTex(text)
  return tex ? (
    <Tex tex={tex} label={text} />
  ) : (
    <bdi dir="ltr" className="font-formula">
      {text}
    </bdi>
  )
}

/** معادلة لفظية تُقرأ من اليسار إلى اليمين كما في الكتاب، وأسماؤها عربية معزولة */
export function WordEquation({ left, right, className }: WordEquationData & { className?: string }) {
  const side = (names: string[], group: string) =>
    names.map((name, index) => (
      <Fragment key={group + name}>
        {index > 0 && <span className="op">+</span>}
        <bdi dir="rtl">{name}</bdi>
      </Fragment>
    ))
  return (
    <span className={cn('word-eq', className)}>
      {side(left, 'l')}
      <span className="op font-formula text-[1.45em] leading-none">→</span>
      {side(right, 'r')}
    </span>
  )
}
