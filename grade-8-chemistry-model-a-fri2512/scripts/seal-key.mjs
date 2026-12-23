/* يحوّل key/answer-key.mjs إلى src/exam/sealedKey.ts بصورة مرمَّزة،
   فلا تظهر الإجابات نصاً مقروءاً في صفحة الاختبار المنشورة.
   هذا ترميز لا تشفير: الموقع ثابت بلا خادم، ومن يملك خبرة برمجية يستطيع فكّه. */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import key from '../key/answer-key.mjs'

const SALT = [0x5b, 0xc1, 0x27, 0x9e, 0x44, 0xf3, 0x18, 0x6d, 0xa2, 0x71, 0x0f]
const bytes = Buffer.from(JSON.stringify(key), 'utf8')
const sealed = Buffer.alloc(bytes.length)
for (let i = 0; i < bytes.length; i += 1) sealed[i] = bytes[i] ^ SALT[i % SALT.length] ^ ((i * 31) & 0xff)

const lines = sealed.toString('base64').match(/.{1,120}/g) ?? []
const target = fileURLToPath(new URL('../src/exam/sealedKey.ts', import.meta.url))
writeFileSync(
  target,
  `/* ملف مولَّد من key/answer-key.mjs — لا تعدّله يدوياً. شغّل: node scripts/seal-key.mjs */\nexport const SEALED_KEY =\n${lines
    .map((line) => `  '${line}'`)
    .join(' +\n')}\n`,
)
console.log(`sealed ${Object.keys(key).length} entries → src/exam/sealedKey.ts (${bytes.length} bytes)`)
