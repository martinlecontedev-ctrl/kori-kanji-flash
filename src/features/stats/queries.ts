import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/schema'
import type { JlptLevel, Kanji } from '@/lib/types'

const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000

const JLPT_LEVELS: readonly JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

function emptyLevelProgress(): Record<JlptLevel, { done: number; total: number }> {
  return Object.fromEntries(JLPT_LEVELS.map((lv) => [lv, { done: 0, total: 0 }])) as Record<
    JlptLevel,
    { done: number; total: number }
  >
}

function startOfLocalDay(d: Date = new Date()): Date {
  const c = new Date(d)
  c.setHours(0, 0, 0, 0)
  return c
}

function localDayKey(d: Date): string {
  return startOfLocalDay(d).toISOString().slice(0, 10)
}

export function useDueCount(): number {
  return useLiveQuery(() => db.cards.where('due').belowOrEqual(new Date()).count(), [], 0)!
}

export function useTotalLearned(): number {
  return useLiveQuery(() => db.cards.count(), [], 0)!
}

export function useLearnedToday(): number {
  return useLiveQuery(
    () => db.cards.where('createdAt').aboveOrEqual(startOfLocalDay()).count(),
    [],
    0,
  )!
}

export function useStreak(): { streak: number; since?: Date } {
  return useLiveQuery(
    async () => {
      const reviews = await db.reviews.orderBy('reviewedAt').reverse().toArray()
      if (reviews.length === 0) return { streak: 0 }

      const activeDays = new Set(reviews.map((r) => localDayKey(new Date(r.reviewedAt))))
      let cursor = startOfLocalDay()

      // If nothing today, streak still counts if yesterday had activity.
      if (!activeDays.has(localDayKey(cursor))) {
        cursor = new Date(cursor.getTime() - DAY_MS)
        if (!activeDays.has(localDayKey(cursor))) return { streak: 0 }
      }

      let streak = 0
      let since = new Date(cursor)
      while (activeDays.has(localDayKey(cursor))) {
        streak += 1
        since = new Date(cursor)
        cursor = new Date(cursor.getTime() - DAY_MS)
      }
      return { streak, since }
    },
    [],
    { streak: 0 },
  )!
}

export function useRetention30d(): { pct: number; hasData: boolean } {
  return useLiveQuery(
    async () => {
      const cutoff = new Date(Date.now() - 30 * DAY_MS)
      const recent = await db.reviews.where('reviewedAt').aboveOrEqual(cutoff).toArray()
      if (recent.length === 0) return { pct: 0, hasData: false }
      const good = recent.filter((r) => r.rating >= 3).length
      return { pct: Math.round((good / recent.length) * 100), hasData: true }
    },
    [],
    { pct: 0, hasData: false },
  )!
}

export function useRecentKanji(limit = 6): Kanji[] {
  return useLiveQuery(
    async () => {
      const reviews = await db.reviews.orderBy('reviewedAt').reverse().limit(200).toArray()
      const ordered: number[] = []
      const seen = new Set<number>()
      for (const r of reviews) {
        if (seen.has(r.kanjiId)) continue
        seen.add(r.kanjiId)
        ordered.push(r.kanjiId)
        if (ordered.length >= limit) break
      }
      if (ordered.length === 0) return []
      const kanjis = await db.kanji.bulkGet(ordered)
      return kanjis.filter((k): k is Kanji => !!k)
    },
    [limit],
    [],
  )!
}

export function useLevelProgress(): Record<JlptLevel, { done: number; total: number }> {
  return useLiveQuery(
    async () => {
      const kanji = await db.kanji.toArray()
      const cardIds = new Set((await db.cards.toArray()).map((c) => c.kanjiId))
      const out = emptyLevelProgress()
      for (const k of kanji) {
        out[k.level].total += 1
        if (cardIds.has(k.id)) out[k.level].done += 1
      }
      return out
    },
    [],
    emptyLevelProgress(),
  )!
}

/** Hours until the next card becomes due, or null if nothing is scheduled. */
export function useNextDueIn(): number | null {
  return useLiveQuery(
    async () => {
      const now = new Date()
      const next = await db.cards.where('due').above(now).first()
      if (!next) return null
      return Math.max(0, Math.round((next.due.getTime() - now.getTime()) / HOUR_MS))
    },
    [],
    null,
  )!
}

export interface KanjiStats {
  seen: number
  accuracyPct: number | null
  nextReviewMs: number | null
}

/** Per-kanji SRS stats used by the Browse detail pane. */
export function useKanjiStats(kanjiId: number | undefined): KanjiStats {
  return useLiveQuery(
    async (): Promise<KanjiStats> => {
      if (!kanjiId) return { seen: 0, accuracyPct: null, nextReviewMs: null }
      const [reviews, card] = await Promise.all([
        db.reviews.where('kanjiId').equals(kanjiId).toArray(),
        db.cards.get(kanjiId),
      ])
      const seen = reviews.length
      const good = reviews.filter((r) => r.rating >= 3).length
      return {
        seen,
        accuracyPct: seen > 0 ? Math.round((good / seen) * 100) : null,
        nextReviewMs: card ? card.due.getTime() - Date.now() : null,
      }
    },
    [kanjiId],
    { seen: 0, accuracyPct: null, nextReviewMs: null },
  )!
}
