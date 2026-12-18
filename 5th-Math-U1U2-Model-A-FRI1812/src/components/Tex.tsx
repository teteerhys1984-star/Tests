import { Fragment } from 'react'
import { renderTex } from '../lib/math'

export function Tex({ m, className = '' }: { m: string; className?: string }) {
  return <span className={'tex ' + className} dir="ltr" dangerouslySetInnerHTML={{ __html: renderTex(m) }} />
}

/** Arabic text with `$...$` math segments rendered through KaTeX in an isolated LTR context. */
export function Rich({ t, className = '' }: { t: string; className?: string }) {
  const parts = t.split('$')
  return (
    <span className={className}>
      {parts.map((s, i) =>
        i % 2 === 1 ? (
          <Tex key={i} m={s} />
        ) : (
          <Fragment key={i}>
            {s.split('\n').map((ln, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {ln}
              </Fragment>
            ))}
          </Fragment>
        ),
      )}
    </span>
  )
}

/** Wrap Latin/number text so it stays left-to-right inside Arabic UI (used for <option> and plain strings). */
export const ltr = (s: string) => '\u2066' + s + '\u2069'
