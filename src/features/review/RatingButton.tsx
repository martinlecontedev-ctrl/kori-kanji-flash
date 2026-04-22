import type { CSSProperties } from 'react'
import type { RatingSpec } from './types'

interface Props {
  rating: RatingSpec
  /** Interval preview shown under the label (e.g. "4 d"). */
  preview: string
  onClick: () => void
}

export function RatingButton({ rating, preview, onClick }: Props) {
  // Local CSS var lets the hover style pick up the rating colour.
  const style = { '--r-color': rating.color } as CSSProperties

  return (
    <button onClick={onClick} className="rating-btn" style={style}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>{rating.label}</span>
        <span
          className="mono"
          style={{
            fontSize: 10,
            color: 'var(--color-muted-2)',
            border: '1px solid var(--color-hairline)',
            padding: '2px 6px',
          }}
        >
          {rating.key}
        </span>
      </div>
      <div className="mono small" style={{ marginTop: 8, fontSize: 11 }}>
        +{preview}
      </div>
      <div
        style={{
          marginTop: 12,
          height: 2,
          width: '100%',
          background: rating.color,
          opacity: 0.5,
        }}
      />
    </button>
  )
}
