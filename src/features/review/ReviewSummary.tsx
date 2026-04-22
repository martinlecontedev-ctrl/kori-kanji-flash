import { RATINGS, type ReviewResult, type RatingId } from './types'

interface Props {
  results: ReviewResult[]
  onHome: () => void
  onLearn: () => void
}

export function ReviewSummary({ results, onHome, onLearn }: Props) {
  const counts: Record<RatingId, number> = { again: 0, hard: 0, good: 0, easy: 0 }
  for (const r of results) counts[r.rating] += 1

  const correct = counts.good + counts.easy + counts.hard
  const pct = results.length ? Math.round((correct / results.length) * 100) : 0

  return (
    <div
      style={{
        padding: '96px 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <div className="eyebrow">Session complete</div>
      <div className="jp" style={{ fontSize: 120, marginTop: 24, color: 'var(--color-accent)' }}>
        完
      </div>
      <h1 className="h1" style={{ marginTop: 24, fontWeight: 400 }}>
        {results.length} cards reviewed
      </h1>
      <div className="body" style={{ marginTop: 12 }}>
        {pct}% retention today. Well done.
      </div>

      <div
        style={{
          marginTop: 56,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 0,
          minWidth: 560,
          border: '1px solid var(--color-hairline)',
        }}
      >
        {RATINGS.map((r, i) => (
          <div
            key={r.id}
            style={{
              padding: 20,
              borderRight: i < RATINGS.length - 1 ? '1px solid var(--color-hairline)' : undefined,
            }}
          >
            <div className="num" style={{ fontSize: 32 }}>
              {counts[r.id]}
            </div>
            <div className="eyebrow" style={{ marginTop: 8 }}>
              {r.label}
            </div>
            <div style={{ marginTop: 10, height: 2, background: r.color, opacity: 0.5 }} />
          </div>
        ))}
      </div>

      <div style={{ marginTop: 48, display: 'flex', gap: 12 }}>
        <button className="btn" onClick={onHome}>
          Back to home
        </button>
        <button className="btn btn-primary" onClick={onLearn}>
          Learn new kanji →
        </button>
      </div>
    </div>
  )
}
