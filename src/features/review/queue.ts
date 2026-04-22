import { db } from '@/db/schema'
import type { CardState, Kanji } from '@/lib/types'

export interface ReviewItem {
  card: CardState
  kanji: Kanji
}

export async function pickReviewQueue(now: Date = new Date(), limit = 50): Promise<ReviewItem[]> {
  const dueCards = await db.cards
    .where('due')
    .belowOrEqual(now)
    .sortBy('due')
  const slice = dueCards.slice(0, limit)
  if (slice.length === 0) return []
  const kanjis = await db.kanji.bulkGet(slice.map((c) => c.kanjiId))
  const items: ReviewItem[] = []
  slice.forEach((card, i) => {
    const k = kanjis[i]
    if (k) items.push({ card, kanji: k })
  })
  return items
}
