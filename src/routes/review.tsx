import { createRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Route as RootRoute } from './__root'
import { db } from '@/db/schema'
import { EmptyState } from '@/components/EmptyState'
import { SectionHeader } from '@/components/SectionHeader'
import { Flashcard } from '@/features/review/Flashcard'
import { RatingButton } from '@/features/review/RatingButton'
import { ReviewSummary } from '@/features/review/ReviewSummary'
import { RATINGS, type RatingId, type ReviewResult } from '@/features/review/types'
import { pickReviewQueue, type ReviewItem } from '@/features/review/queue'
import { review as applyReview } from '@/features/srs/scheduler'
import { formatInterval } from '@/lib/format'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/review',
  component: ReviewPage,
})

type Previews = Record<RatingId, string>
const EMPTY_PREVIEWS: Previews = { again: '—', hard: '—', good: '—', easy: '—' }

function ReviewPage() {
  const navigate = useNavigate()

  const [queue, setQueue] = useState<ReviewItem[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [results, setResults] = useState<ReviewResult[]>([])

  useEffect(() => {
    let cancelled = false
    pickReviewQueue().then((q) => {
      if (!cancelled) setQueue(q)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const item = queue?.[idx]
  const done = queue ? idx >= queue.length : false

  // Interval previews are fully derived from the current card.
  const previews = useMemo<Previews>(() => {
    if (!item) return EMPTY_PREVIEWS
    const now = new Date()
    const out: Previews = { ...EMPTY_PREVIEWS }
    for (const r of RATINGS) {
      const { card } = applyReview(item.card, r.grade, now)
      out[r.id] = formatInterval(card.due.getTime() - now.getTime())
    }
    return out
  }, [item])

  const rate = useCallback(
    async (ratingId: RatingId) => {
      if (!item) return
      const spec = RATINGS.find((r) => r.id === ratingId)!
      const now = new Date()
      const { card: updated, log } = applyReview(item.card, spec.grade, now)
      await db.transaction('rw', db.cards, db.reviews, async () => {
        await db.cards.put(updated)
        await db.reviews.add({
          kanjiId: item.kanji.id,
          rating: spec.grade as 1 | 2 | 3 | 4,
          reviewedAt: now,
          stateBefore: item.card.state,
          stateAfter: updated.state,
          elapsedDays: log.elapsed_days,
        })
      })
      setResults((prev) => [...prev, { kanjiId: item.kanji.id, rating: ratingId }])
      setFlipped(false)
      setIdx((i) => i + 1)
    },
    [item],
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (done || !item) return
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
        return
      }
      if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        rate(RATINGS[parseInt(e.key, 10) - 1].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped, item, done, rate])

  if (!queue) return null

  if (queue.length === 0) {
    return (
      <EmptyState
        eyebrow="No reviews due"
        glyph="空"
        title="You're all caught up."
        description="Come back later, or pick up new kanji from Discover."
      >
        <button className="btn" onClick={() => navigate({ to: '/' })}>
          Back to home
        </button>
        <button className="btn btn-primary" onClick={() => navigate({ to: '/discover' })}>
          Learn new kanji →
        </button>
      </EmptyState>
    )
  }

  if (done) {
    return (
      <ReviewSummary
        results={results}
        onHome={() => navigate({ to: '/' })}
        onLearn={() => navigate({ to: '/discover' })}
      />
    )
  }

  if (!item) return null

  return (
    <div style={{ padding: '48px 0 96px' }}>
      <Header
        index={idx}
        total={queue.length}
        onEnd={() => navigate({ to: '/' })}
      />

      <ProgressBar value={idx / queue.length} />

      <div
        style={{
          marginTop: 56,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Flashcard
          kanji={item.kanji}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
        />

        <div
          style={{
            width: '100%',
            maxWidth: 720,
            marginTop: 32,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 12,
            opacity: flipped ? 1 : 0.35,
            pointerEvents: flipped ? 'auto' : 'none',
            transition: 'opacity 300ms',
          }}
        >
          {RATINGS.map((r) => (
            <RatingButton
              key={r.id}
              rating={r}
              preview={previews[r.id]}
              onClick={() => rate(r.id)}
            />
          ))}
        </div>

        <div className="small" style={{ marginTop: 20, textAlign: 'center' }}>
          {flipped
            ? 'Rate honestly — the schedule depends on it.'
            : 'Try to recall the meaning before flipping.'}
        </div>
      </div>
    </div>
  )
}

function Header({ index, total, onEnd }: { index: number; total: number; onEnd: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <SectionHeader
        eyebrow="Review session"
        title={
          <>
            <span className="num">{index + 1}</span>
            <span style={{ color: 'var(--color-muted)' }}> / {total}</span>
          </>
        }
      />
      <button className="btn btn-ghost" onClick={onEnd}>
        <span style={{ color: 'var(--color-muted)' }}>Esc</span>
        <span>End session</span>
      </button>
    </div>
  )
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div
      style={{
        marginTop: 24,
        height: 1,
        background: 'var(--color-hairline)',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -1,
          height: 3,
          width: `${value * 100}%`,
          background: 'var(--color-ink)',
          transition: 'width 500ms ease',
        }}
      />
    </div>
  )
}
