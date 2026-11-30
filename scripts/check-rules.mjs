// Greps src/ for rule violations that lint does not cover. Prints file:line and exits 1 on any hit.
// R2: no relative parent imports. R1: no bare http(s) URLs outside constants and data.
// R1: no inline hex colours outside the token and exception files.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC = join(ROOT, 'src')
const SCANNED = /\.(astro|ts|tsx|js|mjs|css)$/

const PARENT_IMPORT = /(?:from|import)\s*\(?\s*['"]\.\.\//
const BARE_URL = /https?:\/\/[^\s'"`)<>]+/
const HEX_COLOUR = /#[0-9a-fA-F]{3,8}\b/

// Paths are relative to src/, using forward slashes.
const URL_ALLOWED_PREFIXES = ['constants/', 'data/']
const COLOUR_ALLOWED_FILES = ['styles/global.css', 'styles/flow.css', 'constants/']

const rel = (file) => relative(SRC, file).split(sep).join('/')

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) yield* walk(full)
    else if (SCANNED.test(name)) yield full
  }
}

const isAllowed = (path, allowed) => allowed.some((a) => path === a || path.startsWith(a))

const violations = []
for (const file of walk(SRC)) {
  const path = rel(file)
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, i) => {
    const where = 'src/' + path + ':' + (i + 1)
    if (PARENT_IMPORT.test(line)) violations.push([where, 'R2 relative parent import: ' + line.trim()])
    if (!isAllowed(path, URL_ALLOWED_PREFIXES) && BARE_URL.test(line)) {
      violations.push([where, 'R1 bare URL outside constants/data: ' + line.trim()])
    }
    if (!isAllowed(path, COLOUR_ALLOWED_FILES) && HEX_COLOUR.test(line)) {
      violations.push([where, 'R1 inline hex colour outside token/exception files: ' + line.trim()])
    }
  })
}

if (violations.length) {
  for (const [where, msg] of violations) console.error(where + '  ' + msg)
  console.error(violations.length + ' rule violation(s)')
  process.exit(1)
}
console.log('check:rules: 0 violations')
