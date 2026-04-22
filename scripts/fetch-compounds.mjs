// One-shot script: downloads the latest jmdict-simplified common-words release,
// extracts up to N compound words per JLPT kanji ranked by frequency, and writes
// src/data/compounds.json = { [character]: Compound[] }.
//
// JMdict licence: CC BY-SA 4.0 (EDRDG).
// Run with: pnpm kanji:fetch-compounds

import { writeFile, mkdir, readFile } from 'node:fs/promises'
import { writeFileSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { execSync } from 'node:child_process'
import { tmpdir } from 'node:os'

const __dirname = dirname(fileURLToPath(import.meta.url))
const INPUT = resolve(__dirname, '../src/data/kanji.json')
const OUTPUT = resolve(__dirname, '../src/data/compounds.json')
const PER_KANJI = 4
const RELEASES_API = 'https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest'

async function latestCommonAsset() {
  const res = await fetch(RELEASES_API, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!res.ok) throw new Error(`GitHub API ${res.status}`)
  const release = await res.json()
  const asset = release.assets.find((a) => /^jmdict-eng-common-.*\.json\.tgz$/.test(a.name))
  if (!asset) {
    const names = release.assets.map((a) => a.name).join(', ')
    throw new Error(`No jmdict-eng-common-*.json.tgz asset found. Available: ${names}`)
  }
  return asset
}

async function downloadAndParse(url, name) {
  console.log(`Downloading ${name}…`)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download failed ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())

  const tmpFile = `${tmpdir()}/${name}`
  writeFileSync(tmpFile, buffer)
  try {
    console.log('Extracting…')
    const out = execSync(`tar -xzOf "${tmpFile}"`, { maxBuffer: 256 * 1024 * 1024 })
    return JSON.parse(out.toString('utf-8'))
  } finally {
    try {
      unlinkSync(tmpFile)
    } catch {}
  }
}

// TODO: jmdict-simplified drops the JMdict nf/news/ichi priority tags, so we
// can't rank by true corpus frequency. A future improvement is to parse raw
// JMdict XML from EDRDG and use <ke_pri> tags for exact ranking.
function scoreForm(form, word) {
  let score = form.common ? 100 : 0
  const len = form.text.length
  if (len === 2) score += 300      // prefer the classical 2-kanji jukugo form
  else if (len === 3) score += 100
  else if (len === 4) score += 30
  else score -= len * 6
  score += Math.min(50, (word.sense?.length ?? 0) * 12) // polysemy ≈ frequency
  return score
}

async function main() {
  const asset = await latestCommonAsset()
  const dict = await downloadAndParse(asset.browser_download_url, asset.name)
  console.log(`Loaded ${dict.words.length} common entries`)

  const kanji = JSON.parse(await readFile(INPUT, 'utf-8'))
  const kanjiSet = new Set(kanji.map((k) => k.character))

  const index = new Map() // char → [{ word, form, score }]
  for (const word of dict.words) {
    if (!word.kanji || word.kanji.length === 0) continue
    const form = word.kanji.find((k) => k.common) || word.kanji[0]
    if (!form.text || form.text.length < 2) continue

    const score = scoreForm(form, word)
    const seen = new Set()
    for (const ch of form.text) {
      if (!kanjiSet.has(ch) || seen.has(ch)) continue
      seen.add(ch)
      if (!index.has(ch)) index.set(ch, [])
      index.get(ch).push({ word, form, score })
    }
  }

  const compounds = {}
  for (const [ch, candidates] of index) {
    candidates.sort((a, b) => b.score - a.score)

    const picked = []
    const seenWritten = new Set()
    for (const { word, form } of candidates) {
      if (seenWritten.has(form.text)) continue
      seenWritten.add(form.text)
      const kana = word.kana.find((k) => k.common) || word.kana[0]
      const gloss = word.sense?.[0]?.gloss?.[0]?.text ?? '—'
      picked.push({ written: form.text, reading: kana.text, gloss })
      if (picked.length >= PER_KANJI) break
    }
    compounds[ch] = picked
  }

  await mkdir(dirname(OUTPUT), { recursive: true })
  await writeFile(OUTPUT, JSON.stringify(compounds) + '\n')

  const missing = kanji.filter((k) => !compounds[k.character]?.length)
  console.log(`\nWrote compounds for ${Object.keys(compounds).length} kanji → ${OUTPUT}`)
  console.log(`Kanji with no compounds: ${missing.length}`)
  if (missing.length && missing.length <= 40) {
    console.log(`  ${missing.map((k) => k.character).join(' ')}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
