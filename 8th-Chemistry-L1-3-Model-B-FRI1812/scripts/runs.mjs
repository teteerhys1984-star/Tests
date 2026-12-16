import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
await build({ entryPoints: ['src/lib/tex.ts'], bundle: true, platform: 'node', format: 'esm', outfile: 'node_modules/.tex.mjs', logLevel: 'error' })
const t = await import(pathToFileURL('node_modules/.tex.mjs').href)
const html = t.richToHtml(process.argv[2])
console.log(html.replace(/<span aria-hidden="true">.*?<\/span><\/span>/g, '').replace(/<span class="fx"[^>]*aria-label="([^"]*)"[^>]*>/g, '⟦$1⟧'))
