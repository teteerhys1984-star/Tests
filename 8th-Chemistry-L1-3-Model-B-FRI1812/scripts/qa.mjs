import { build } from 'esbuild'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
const out = 'node_modules/.qa-bundle.mjs'
await build({ entryPoints: ['src/lib/qa.ts'], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error' })
const { runChecks } = await import(pathToFileURL(out).href + '?t=' + Date.now())
const checks = runChecks()
let bad = 0
for (const c of checks) {
  console.log((c.ok ? 'PASS' : 'FAIL') + '  ' + c.label + (c.detail ? '  [' + c.detail + ']' : ''))
  if (!c.ok) bad++
}
console.log(bad ? `\n${bad} FAILED` : '\nALL CHECKS PASSED')
process.exit(bad ? 1 : 0)
