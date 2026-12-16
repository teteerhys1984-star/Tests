import fs from 'node:fs'
let css = fs.readFileSync('node_modules/katex/dist/katex.min.css', 'utf8')
const keep = ['Main-Regular','Main-Bold','Main-Italic','Math-Italic','AMS-Regular','Size1-Regular','Size2-Regular']
// keep only needed @font-face blocks, woff2 only
css = css.replace(/@font-face\{[^}]*\}/g, (block) => {
  const m = block.match(/KaTeX_([A-Za-z0-9-]+)\.woff2/)
  if (!m || !keep.includes(m[1])) return ''
  const fam = block.match(/font-family:([^;]+);/)[1]
  const style = (block.match(/font-style:([^;}]+)/)||[,'normal'])[1]
  const weight = (block.match(/font-weight:([^;}]+)/)||[,'normal'])[1]
  return `@font-face{font-display:swap;font-family:${fam};font-style:${style};font-weight:${weight};src:url(../../node_modules/katex/dist/fonts/KaTeX_${m[1]}.woff2) format("woff2")}`
})
fs.writeFileSync('src/styles/katex-lite.css', css)
console.log('ok', css.length)
