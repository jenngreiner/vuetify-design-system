/**
 * `npm run tokens`: writes the files generated from tokens/ (see outputs.ts).
 * `npm run tokens -- --check` only reports files that are out of date.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildTokenOutputs } from './outputs'

const root = fileURLToPath(new URL('..', import.meta.url))
const check = process.argv.includes('--check')
let stale = 0

for (const [path, content] of Object.entries(buildTokenOutputs())) {
    const file = root + path
    let current = ''
    try {
        current = readFileSync(file, 'utf8')
    } catch {
        // New file.
    }
    if (current === content) continue
    stale++
    if (check) console.error(`Out of date: ${path}`)
    else {
        writeFileSync(file, content)
        console.log(`Wrote ${path}`)
    }
}

if (check && stale) {
    console.error('Run `npm run tokens` to regenerate.')
    process.exit(1)
}
if (!stale) console.log('Generated files are up to date.')
