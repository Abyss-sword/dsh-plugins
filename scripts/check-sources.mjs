/**
 * Check that every plugin entry in index.json points at a reachable git repository.
 *
 * Run: node scripts/check-sources.mjs
 *
 * Anonymous `info/refs` is exactly what the Host asks before it clones a plugin, so a
 * non-200 here means the market row would fail to install.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const index = JSON.parse(fs.readFileSync(path.join(root, 'index.json'), 'utf8'))

let failed = false
for (const plugin of index.plugins ?? []) {
  const [version] = plugin.versions ?? []
  const source = version?.source
  if (source?.type !== 'git') {
    console.log(`SKIP  ${plugin.name}: source type ${source?.type ?? 'missing'}`)
    continue
  }
  const endpoint = `${source.url}/info/refs?service=git-upload-pack`
  try {
    const response = await fetch(endpoint, { method: 'GET', headers: { 'User-Agent': 'dsh-plugins-index-check' } })
    const ok = response.ok
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${plugin.name} ${source.url} -> ${response.status}`)
    if (!ok) failed = true
  } catch (error) {
    console.log(`FAIL  ${plugin.name} ${source.url} -> ${String(error?.message ?? error)}`)
    failed = true
  }
}

console.log(failed ? 'SOURCES FAILED' : 'SOURCES OK')
process.exitCode = failed ? 1 : 0
