/* إصلاح تسلسلات الهروب المفقودة: \mathrm مفردة → \\mathrm داخل نصوص TS */
import fs from 'node:fs'

const file = 'src/data/questions.ts'
let s = fs.readFileSync(file, 'utf8')

// أي أمر TeX بشرطة مفردة داخل ملف TS هو خطأ (يجب أن تكون مزدوجة)
const re = /(?<!\\)\\(mathrm|text|times|rightarrow|neq|equiv)(?![a-zA-Z])/g
const before = [...s.matchAll(re)].length
s = s.replace(re, '\\\\$1')
fs.writeFileSync(file, s)

const after = [...fs.readFileSync(file, 'utf8').matchAll(re)].length
console.log(`fixed ${before} broken escapes; remaining: ${after}`)
if (after !== 0) process.exit(1)
