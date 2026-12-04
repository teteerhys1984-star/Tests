/* =====================================================================
   العرض العلمي — KaTeX لكل رمز ورقم وتعبير علمي
   كل مقطع علمي يُعزل صراحة: dir="ltr" + direction:ltr + unicode-bidi:isolate
   (عقد المنصة في docs/SCIENTIFIC_RENDERING.md)
   ===================================================================== */
import katex from 'katex'
import React from 'react'

const cache = new Map<string, string>()

export function texHtml(tex: string, display = false): string {
  const key = (display ? 'D:' : 'I:') + tex
  let h = cache.get(key)
  if (h === undefined) {
    h = katex.renderToString(tex, {
      throwOnError: false,
      errorColor: '#b3402e',
      displayMode: display,
      strict: 'ignore',
      output: 'htmlAndMathml',
      trust: false,
    })
    cache.set(key, h)
  }
  return h
}

/** مقطع علمي معزول LTR داخل النص العربي */
export function K({ t, d = false, className = '' }: { t: string; d?: boolean; className?: string }) {
  return (
    <span
      dir="ltr"
      className={'k' + (d ? ' k-display' : '') + (className ? ' ' + className : '')}
      style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
      dangerouslySetInnerHTML={{ __html: texHtml(t, d) }}
    />
  )
}

/** نص عربي مختلط بمقاطع علمية بين $...$ — كل مقطع يُعزل تلقائياً */
export function R({ s, className = '' }: { s: string; className?: string }) {
  const parts = s.split('$')
  return (
    <span className={className || undefined}>
      {parts.map((p, i) =>
        i % 2 === 1 ? <K key={i} t={p} /> : p ? <React.Fragment key={i}>{p}</React.Fragment> : null,
      )}
    </span>
  )
}

/* ---------------- مولّدات ترميز قياسية ---------------- */

/** الترميز النووي: الكتلي أعلى اليسار، الذري أسفل اليسار، الشحنة أعلى اليمين */
export const nuclide = (sym: string, A: number | string, Z: number | string, charge = '') =>
  `{}^{${A}}_{${Z}}\\mathrm{${sym}}${charge ? `^{${charge}}` : ''}`

/** رمز أيون: المقدار ثم الإشارة أعلى اليمين (Ca^{2+}) */
export const ion = (sym: string, magnitude: number, sign: '+' | '-') =>
  `\\mathrm{${sym}}^{${magnitude === 1 ? '' : magnitude}${sign}}`

/** صيغة كيميائية بأرقام سفلية حقيقية */
export const fm = (s: string) => `\\mathrm{${s}}`

/** التوزيع الإلكتروني على السويات بصيغة الكتاب 2-8-8 */
export const config = (shells: number[]) => shells.join('\\text{-}')

/** عدد مجرد */
export const num = (n: number | string) => `\\mathrm{${n}}`

/** قيمة شحنة مستقلة: الإشارة أولاً ثم المقدار (+2 / −2) */
export const chargeValue = (n: number) =>
  n === 0 ? '\\mathrm{0}' : `\\mathrm{${n > 0 ? '+' : '-'}${Math.abs(n)}}`

/** معادلة أيونية: Mg → Mg^{2+} + 2e^{-} */
export const ionEq = (atom: string, ionTex: string, electrons: number, gain = false) =>
  gain
    ? `\\mathrm{${atom}} + ${electrons === 1 ? '' : electrons}e^{-} \\rightarrow ${ionTex}`
    : `\\mathrm{${atom}} \\rightarrow ${ionTex} + ${electrons === 1 ? '' : electrons}e^{-}`
