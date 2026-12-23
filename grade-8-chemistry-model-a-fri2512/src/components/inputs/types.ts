import type { ReactNode } from 'react'
import type { Answer, Branch } from '../../exam/types'

export type InputProps<B extends Branch, V extends Answer> = {
  branch: B
  value: V | undefined
  onChange: (value: V) => void
}
/** أدوات الكتابة تضع نص الفرع مع حقل الإجابة في عمود، واللوحة العلمية بجانبهما */
export type PadInputProps<B extends Branch, V extends Answer> = InputProps<B, V> & { head: ReactNode }
