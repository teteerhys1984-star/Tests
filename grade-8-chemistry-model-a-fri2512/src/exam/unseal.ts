import type { ExamKey } from './types'
import { SEALED_KEY } from './sealedKey'

const SALT = [0x5b, 0xc1, 0x27, 0x9e, 0x44, 0xf3, 0x18, 0x6d, 0xa2, 0x71, 0x0f]
let opened: ExamKey | null = null

/** يفكّ مفتاح التصحيح. يُستدعى بعد التسليم أو داخل منطقة المعلم فقط. */
export function openKey(): ExamKey {
  if (opened) return opened
  const raw = atob(SEALED_KEY)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i) ^ SALT[i % SALT.length] ^ ((i * 31) & 0xff)
  opened = JSON.parse(new TextDecoder().decode(bytes)) as ExamKey
  return opened
}
