import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
await build({ entryPoints: ['scripts/diagEntry.ts'], bundle: true, platform: 'node', format: 'esm', outfile: 'node_modules/.diag.mjs', logLevel: 'error' })
await import(pathToFileURL('node_modules/.diag.mjs').href)
