/**
 * Merge one plugin repository's market entry into this index.
 *
 * Usage: node scripts/add-plugin.mjs <plugin-repo-directory>
 *
 * Reads `<plugin>/market/index.json` (or `<plugin>/index.json`), takes every entry it
 * carries, replaces entries with the same name, and rewrites index.json sorted by name.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const indexPath = path.join(root, 'index.json')
const target = process.argv[2]

if (!target) {
  console.error('usage: node scripts/add-plugin.mjs <plugin-repo-directory>')
  process.exit(1)
}

const candidate = ['market/index.json', 'index.json']
  .map((file) => path.join(target, file))
  .find((file) => fs.existsSync(file))
if (candidate === undefined) {
  console.error(`no market/index.json or index.json under ${target}`)
  process.exit(1)
}

const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8'))
const incoming = Array.isArray(parsed) ? parsed : (parsed.plugins ?? [parsed])
if (incoming.length === 0) {
  console.error(`${candidate} carries no plugin entries`)
  process.exit(1)
}

const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'))
const byName = new Map(index.plugins.map((entry) => [entry.name, entry]))
for (const entry of incoming) {
  if (typeof entry?.name !== 'string' || entry.name === '') {
    console.error(`${candidate} has an entry without a name`)
    process.exit(1)
  }
  byName.set(entry.name, entry)
}
index.plugins = [...byName.values()].sort((left, right) => left.name.localeCompare(right.name))
fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n')

console.log(JSON.stringify({
  source: candidate,
  merged: incoming.map((entry) => `${entry.name}@${entry.versions?.[0]?.version ?? '?'}`),
  plugins: index.plugins.map((entry) => `${entry.name}@${entry.versions?.[0]?.version ?? '?'}`),
}, null, 2))
