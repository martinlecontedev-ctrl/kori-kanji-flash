import type { Compound } from '@/features/examples/compounds'

/** 2×2 grid used by Browse's "Examples in use" section. */
export function CompoundGrid({ items }: { items: Compound[] }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 1,
        background: 'var(--color-hairline)',
        border: '1px solid var(--color-hairline)',
      }}
    >
      {items.map((ex, i) => (
        <div key={i} style={{ padding: '24px 28px', background: 'var(--color-paper)' }}>
          <div className="jp" style={{ fontSize: 32, letterSpacing: '0.02em' }}>
            {ex.written}
          </div>
          <div className="mono small" style={{ marginTop: 8, color: 'var(--color-muted)' }}>
            {ex.reading}
          </div>
          <div className="body" style={{ marginTop: 8 }}>
            {ex.gloss}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Vertical list with a left-border accent — used by Discover's "Example" stage. */
export function CompoundList({ items }: { items: Compound[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {items.map((ex, i) => (
        <div
          key={i}
          style={{
            borderLeft: '1px solid var(--color-hairline-strong)',
            paddingLeft: 20,
          }}
        >
          <div className="jp" style={{ fontSize: 26, letterSpacing: '0.02em' }}>
            {ex.written}
          </div>
          <div className="mono small" style={{ marginTop: 6, color: 'var(--color-muted)' }}>
            {ex.reading}
          </div>
          <div className="body" style={{ marginTop: 6 }}>
            {ex.gloss}
          </div>
        </div>
      ))}
    </div>
  )
}
