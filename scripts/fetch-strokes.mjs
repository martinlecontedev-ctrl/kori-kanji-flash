// One-shot script: for each JLPT kanji in src/data/kanji.json, pulls the
// KanjiVG SVG, extracts each stroke's path `d` in order, and writes
// src/data/strokes.json = { [character]: string[] }.
//
// KanjiVG licence: CC BY-SA 3.0 (requires attribution if we ship the data).
// Run with: pnpm kanji:fetch-strokes

import { writeFile, mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const INPUT = resolve(__dirname, '../src/data/kanji.json')
const OUTPUT = resolve(__dirname, '../src/data/strokes.json')

const CDN = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji'
const CONCURRENCY = 10
// KanjiVG uses lowercase hex, 5 digits, zero-padded, no variant suffix.
function svgUrl(character) {
  const cp = character.codePointAt(0).toString(16).padStart(5, '0')
  return `${CDN}/${cp}.svg`
}

async function fetchStrokes(character) {
  const res = await fetch(svgUrl(character))
  if (!res.ok) return null
  const text = await res.text()
  // Paths appear in document order = stroke order. Stroke numbers are
  // emitted as <text>, so the regex isolates the strokes cleanly.
  return [...text.matchAll(/<path\s+[^>]*d="([^"]+)"/g)].map((m) => m[1])
}

async function mapLimit(items, limit, fn) {
  let cursor = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = cursor++
      if (i >= items.length) return
      await fn(items[i], i)
    }
  })
  await Promise.all(workers)
}

async function main() {
  const kanji = JSON.parse(await readFile(INPUT, 'utf-8'))
  console.log(`Fetching strokes for ${kanji.length} kanji…`)

  const result = {}
  const missing = []
  let done = 0

  await mapLimit(kanji, CONCURRENCY, async (k) => {
    try {
      const strokes = await fetchStrokes(k.character)
      if (strokes && strokes.length > 0) result[k.character] = strokes
      else missing.push(k.character)
    } catch (err) {
      missing.push(k.character)
      console.warn(`  ! ${k.character}: ${err.message}`)
    }
    done++
    if (done % 100 === 0 || done === kanji.length) {
      console.log(`  ${done}/${kanji.length} (${missing.length} missing)`)
    }
  })

  await mkdir(dirname(OUTPUT), { recursive: true })
  await writeFile(OUTPUT, JSON.stringify(result) + '\n')

  console.log(`\nWrote ${Object.keys(result).length} kanji → ${OUTPUT}`)
  if (missing.length > 0) {
    console.log(`Missing from KanjiVG: ${missing.slice(0, 20).join(' ')}${missing.length > 20 ? ' …' : ''}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
