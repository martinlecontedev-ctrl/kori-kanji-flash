import { db } from '@/db/schema'
import type { JlptLevel, Kanji } from '@/lib/types'

/**
 * Pick N new kanji (not yet in cards) to introduce this session.
 * Priority: current level first (by frequency asc), then spill over to adjacent levels.
 */
export async function pickDiscoverQueue(
  preferredLevel: JlptLevel,
  limit = 6,
): Promise<Kanji[]> {
  const known = new Set((await db.cards.toArray()).map((c) => c.kanjiId))
  const all = await db.kanji.orderBy('frequency').toArray()
  const unknown = all.filter((k) => !known.has(k.id))
  if (unknown.length === 0) return []

  const order: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']
  const startIdx = order.indexOf(preferredLevel)
  const priority = [
    ...order.slice(startIdx),
    ...order.slice(0, startIdx).reverse(),
  ]

  const picked: Kanji[] = []
  for (const lv of priority) {
    for (const k of unknown) {
      if (k.level !== lv) continue
      if (picked.includes(k)) continue
      picked.push(k)
      if (picked.length >= limit) return picked
    }
  }
  return picked
}
