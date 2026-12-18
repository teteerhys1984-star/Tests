import { Fragment, type ReactNode } from 'react'
import { renderTex } from '../lib/math'

export function Tex({ m, className = '' }: { m: string; className?: string }) {
  return <span className={'tex ' + className} dir="ltr" dangerouslySetInnerHTML={{ __html: renderTex(m) }} />
}

/* Plain Arabic may still contain numbers, units and operators. Isolate each LTR run without changing its characters. */
export const LTR_RUN = /((?:[\dA-Za-z]+(?:[.,٫/]\d+)*[°%²³]?|[=<>≤≥≠∥⊥×÷+\-–/^%°∠²³]+)(?:(?:[ \t]*[,،;؛][ \t]*|[ \t]+)(?:[\dA-Za-z]+(?:[.,٫/]\d+)*[°%²³]?|[=<>≤≥≠∥⊥×÷+\-–/^%°∠²³]+))*)/g

/** Unicode bidi isolates are valid inside option text, where nested elements are not allowed. */
export function isolateLtrText(text: string): string {
  return text.replace(LTR_RUN, (run) => `\u2066${run}\u2069`)
}

function PlainLine({ text }: { text: string }) {
  const parts = text.split(LTR_RUN)
  return <>{parts.map((part, i) => i % 2 === 1
    ? <bdi key={i} dir="ltr" className="ltr-isolate">{part}</bdi>
    : part)}</>
}

function Plain({ text }: { text: string }): ReactNode {
  return <>{text.split('\n').map((line, i) => (
    <Fragment key={i}>{i > 0 && <br />}<PlainLine text={line} /></Fragment>
  ))}</>
}

/** Arabic remains RTL; authored `$...$` math and detected LTR runs are isolated independently. */
export function Rich({ t, className = '' }: { t: string; className?: string }) {
  const parts = t.split('$')
  return (
    <span className={className}>
      {parts.map((part, i) => i % 2 === 1 ? <Tex key={i} m={part} /> : <Plain key={i} text={part} />)}
    </span>
  )
}
