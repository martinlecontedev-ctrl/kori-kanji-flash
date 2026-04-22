import type { JlptLevel, Kanji } from '@/lib/types'
import raw from './kanji.json'

/**
 * Bump whenever kanji.json is regenerated or its shape changes.
 * The app wipes and reseeds the kanji table when this number changes.
 */
export const SEED_VERSION = 1

interface RawKanji {
  character: string
  level: string
  meaning: string
  onyomi: string
  kunyomi: string
  strokes: number
}

export const SEED_KANJI: Kanji[] = (raw as RawKanji[]).map((k) => ({
  id: k.character.codePointAt(0) as number,
  character: k.character,
  level: k.level as JlptLevel,
  meaning: k.meaning,
  onyomi: k.onyomi,
  kunyomi: k.kunyomi,
  strokes: k.strokes,
}))
