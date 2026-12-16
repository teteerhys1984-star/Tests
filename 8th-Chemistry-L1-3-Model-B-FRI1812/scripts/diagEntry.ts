import { ALL_BRANCHES, QUESTIONS } from '../src/data'
import { richToHtml } from '../src/lib/tex'
const strs: string[] = []
for (const q of QUESTIONS) { if (q.stem) strs.push(q.stem); for (const b of q.branches) strs.push(b.prompt, b.explanation, b.bookBasis, b.note ?? '', ...b.options, ...b.reasons) }
const seen = new Set<string>()
for (const s of strs) {
  // نزيل الرموز الصريحة {{ }} و $ $ و [[ ]] ثم نفحص ما بقي
  const plain = s.replace(/\{\{[^}]+\}\}|\$[^$]+\$|\[\[[^\]]+\]\]/g, ' ¶ ')
  const html = richToHtml(plain)
  for (const m of html.matchAll(/aria-label="([^"]*)"/g)) seen.add(m[1])
}
console.log([...seen].join('\n'))
