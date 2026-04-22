// One-shot script: pulls JLPT kanji data from kanjiapi.dev and writes
// src/data/kanji.json. Run with: pnpm kanji:fetch

import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const OUTPUT = resolve(__dirname, '../src/data/kanji.json')

const API = 'https://kanjiapi.dev/v1'
const LEVELS = [5, 4, 3, 2, 1] // N5 (easy) → N1 (hard)
const CONCURRENCY = 10

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} → ${res.status}`)
  return res.json()
}

async function mapLimit(items, limit, fn) {
  let cursor = 0
  const out = new Array(items.length)
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = cursor++
      if (i >= items.length) return
      out[i] = await fn(items[i], i)
    }
  })
  await Promise.all(workers)
  return out
}

async function main() {
  console.log('Fetching JLPT lists…')
  const byLevel = {}
  for (const lv of LEVELS) {
    byLevel[lv] = await fetchJson(`${API}/kanji/jlpt-${lv}`)
    console.log(`  N${lv}: ${byLevel[lv].length} kanji`)
  }

  // Deduplicate — prefer the easiest level if a kanji appears in multiple lists.
  const byChar = new Map()
  for (const lv of LEVELS) {
    for (const ch of byLevel[lv]) {
      if (byChar.has(ch)) continue
      byChar.set(ch, `N${lv}`)
    }
  }
  const list = [...byChar.entries()].map(([character, level]) => ({ character, level }))
  console.log(`\nUnique JLPT kanji: ${list.length}\nFetching details…`)

  let done = 0
  const detailed = await mapLimit(list, CONCURRENCY, async (item) => {
    const d = await fetchJson(`${API}/kanji/${encodeURIComponent(item.character)}`)
    done++
    if (done % 100 === 0 || done === list.length) {
      console.log(`  ${done}/${list.length}`)
    }
    return {
      character: item.character,
      level: item.level,
      meaning: Array.isArray(d.meanings) ? d.meanings.join(', ') : '',
      onyomi: Array.isArray(d.on_readings) ? d.on_readings.join(', ') : '',
      kunyomi: Array.isArray(d.kun_readings) ? d.kun_readings.join(', ') : '',
      strokes: typeof d.stroke_count === 'number' ? d.stroke_count : 0,
    }
  })

  const levelOrder = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 }
  detailed.sort((a, b) => {
    const la = levelOrder[a.level] ?? 99
    const lb = levelOrder[b.level] ?? 99
    if (la !== lb) return la - lb
    return a.character.codePointAt(0) - b.character.codePointAt(0)
  })

  await mkdir(dirname(OUTPUT), { recursive: true })
  await writeFile(OUTPUT, JSON.stringify(detailed, null, 2) + '\n')
  console.log(`\nWrote ${detailed.length} kanji → ${OUTPUT}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
