// One-shot script: downloads Tatoeba JP+EN sentence dumps and their translation
// links, picks one short, good-quality Japanese sentence per JLPT kanji with
// its English translation, and writes src/data/sentences.json.
//
// Tatoeba licence: CC BY 2.0 FR.
// Run with: pnpm kanji:fetch-sentences

import { writeFile, mkdir, readFile } from 'node:fs/promises'
import { createReadStream, mkdtempSync, rmSync, createWriteStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join } from 'node:path'
import { execSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const __dirname = dirname(fileURLToPath(import.meta.url))
const INPUT = resolve(__dirname, '../src/data/kanji.json')
const OUTPUT = resolve(__dirname, '../src/data/sentences.json')

const URL_SENTENCES = 'https://downloads.tatoeba.org/exports/sentences.tar.bz2'
const URL_LINKS = 'https://downloads.tatoeba.org/exports/links.tar.bz2'

// Sentence quality heuristics — prefer short, natural-feeling sentences.
const MIN_JP_LEN = 5
const MAX_JP_LEN = 30
const MAX_EN_LEN = 90
const PER_KANJI = 2

async function download(url, target) {
  console.log(`  ${url}`)
  const res = await fetch(url, {
    headers: { 'User-Agent': 'kori-kanji-flash/0.1 (one-shot data fetch)' },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  await pipeline(Readable.fromWeb(res.body), createWriteStream(target))
}

async function linesOf(path) {
  return createInterface({ input: createReadStream(path), crlfDelay: Infinity })
}

function isKanji(ch) {
  const code = ch.codePointAt(0) ?? 0
  return code >= 0x4e00 && code <= 0x9fff
}

/** Length of the consecutive kanji run containing position `idx`. */
function kanjiRunLength(text, idx) {
  let start = idx
  while (start > 0 && isKanji(text[start - 1])) start--
  let end = idx
  while (end < text.length - 1 && isKanji(text[end + 1])) end++
  return end - start + 1
}

function scoreSentence(jp, en, targetChar) {
  let score = 0
  // Sentence length — prefer compact, beginner-friendly phrases.
  if (jp.length >= 8 && jp.length <= 18) score += 50
  else if (jp.length <= 25) score += 20
  if (en.length >= 15 && en.length <= 50) score += 20

  // Penalise proper-noun-heavy Tatoeba patterns and quoted titles.
  if (/\b(Tom|Mary|John|Ken)\b/.test(en)) score -= 8
  if (/[「」『』]/.test(jp)) score -= 10

  // Reward sentences where the target kanji appears in a short context
  // (standalone or as part of a classical 2-kanji jukugo) rather than deep
  // inside a specialised compound like 北斗七星 (run of 4).
  let bestRun = 99
  for (let i = 0; i < jp.length; i++) {
    if (jp[i] !== targetChar) continue
    bestRun = Math.min(bestRun, kanjiRunLength(jp, i))
  }
  if (bestRun === 1) score += 40
  else if (bestRun === 2) score += 25
  else if (bestRun === 3) score -= 5
  else if (bestRun >= 4) score -= 30
  return score
}

async function main() {
  const workDir = mkdtempSync(join(tmpdir(), 'kori-tatoeba-'))
  console.log(`Work dir: ${workDir}`)

  try {
    console.log('Downloading Tatoeba exports…')
    await Promise.all([
      download(URL_SENTENCES, `${workDir}/sentences.tar.bz2`),
      download(URL_LINKS, `${workDir}/links.tar.bz2`),
    ])

    console.log('Decompressing…')
    execSync(`tar -xjf "${workDir}/sentences.tar.bz2" -C "${workDir}"`)
    execSync(`tar -xjf "${workDir}/links.tar.bz2" -C "${workDir}"`)

    console.log('Scanning sentences (filtering jpn + eng)…')
    const jpMap = new Map()
    const enMap = new Map()
    for await (const line of await linesOf(`${workDir}/sentences.csv`)) {
      const [id, lang, text] = line.split('\t')
      if (!id || !lang || !text) continue
      if (lang === 'jpn') {
        if (text.length >= MIN_JP_LEN && text.length <= MAX_JP_LEN) jpMap.set(id, text)
      } else if (lang === 'eng') {
        if (text.length <= MAX_EN_LEN) enMap.set(id, text)
      }
    }
    console.log(`  ${jpMap.size} JP / ${enMap.size} EN sentences`)

    console.log('Joining JP↔EN via links…')
    const pairs = new Map() // jp_id → en_id
    for await (const line of await linesOf(`${workDir}/links.csv`)) {
      const [src, trg] = line.split('\t')
      if (!jpMap.has(src) || !enMap.has(trg)) continue
      // Keep the first match; later candidates are deduped by JP id.
      if (!pairs.has(src)) pairs.set(src, trg)
    }
    console.log(`  ${pairs.size} JP↔EN sentence pairs`)

    const kanji = JSON.parse(await readFile(INPUT, 'utf-8'))
    const kanjiSet = new Set(kanji.map((k) => k.character))

    console.log('Indexing sentences by kanji…')
    const byChar = new Map()
    for (const [jpId, enId] of pairs) {
      const jp = jpMap.get(jpId)
      const en = enMap.get(enId)
      if (!jp || !en) continue
      const seen = new Set()
      for (const ch of jp) {
        if (!kanjiSet.has(ch) || seen.has(ch)) continue
        seen.add(ch)
        if (!byChar.has(ch)) byChar.set(ch, [])
        byChar.get(ch).push({ jp, en, score: scoreSentence(jp, en, ch) })
      }
    }

    console.log(`Picking top ${PER_KANJI} per kanji…`)
    const sentences = {}
    for (const [ch, candidates] of byChar) {
      candidates.sort((a, b) => b.score - a.score)
      const picks = []
      const seenJp = new Set()
      for (const c of candidates) {
        if (seenJp.has(c.jp)) continue
        seenJp.add(c.jp)
        picks.push({ jp: c.jp, en: c.en })
        if (picks.length >= PER_KANJI) break
      }
      sentences[ch] = picks
    }

    await mkdir(dirname(OUTPUT), { recursive: true })
    await writeFile(OUTPUT, JSON.stringify(sentences) + '\n')

    const missing = kanji.filter((k) => !sentences[k.character]?.length)
    console.log(`\nWrote sentences for ${Object.keys(sentences).length} kanji → ${OUTPUT}`)
    console.log(`Kanji without sentences: ${missing.length}`)
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
