import Dexie, { type EntityTable } from 'dexie'
import type { CardState, Kanji, ReviewLog } from '@/lib/types'
import { SEED_KANJI, SEED_VERSION } from '@/data/kanji.seed'

const SEED_VERSION_KEY = 'kori.kanjiSeedVersion'

export class KoriDB extends Dexie {
  kanji!: EntityTable<Kanji, 'id'>
  cards!: EntityTable<CardState, 'kanjiId'>
  reviews!: EntityTable<ReviewLog, 'id'>

  constructor() {
    super('kori')
    this.version(1).stores({
      kanji: '++id, character, level, frequency',
      cards: 'kanjiId, due, state',
      reviews: '++id, kanjiId, reviewedAt',
    })
    this.version(2).stores({
      cards: 'kanjiId, due, state, createdAt',
    })
  }
}

export const db = new KoriDB()

/**
 * Seeds the kanji table from the static JSON. Each kanji gets its Unicode
 * code point as a stable explicit id — safe to re-seed without breaking refs
 * from cards/reviews as long as the character set doesn't shrink.
 *
 * When SEED_VERSION bumps we wipe kanji/cards/reviews because a version
 * change signals that the data shape or id scheme changed.
 */
export async function ensureKanjiSeed() {
  const stored = localStorage.getItem(SEED_VERSION_KEY)
  const count = await db.kanji.count()

  if (count > 0 && stored === String(SEED_VERSION)) return

  await db.transaction('rw', db.kanji, db.cards, db.reviews, async () => {
    await db.kanji.clear()
    await db.cards.clear()
    await db.reviews.clear()
    await db.kanji.bulkPut(SEED_KANJI)
  })
  localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION))
}
