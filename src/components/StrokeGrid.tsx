import { useEffect, useState } from 'react'

interface Props {
  character: string
  /** Fallback stroke count used to render empty cells while data is loading. */
  fallbackStrokes: number
}

type StrokeMap = Record<string, string[]>

// Session-scoped cache so we only fetch the JSON chunk once per page load.
let cachePromise: Promise<StrokeMap> | null = null
function loadStrokes(): Promise<StrokeMap> {
  if (!cachePromise) {
    cachePromise = import('@/data/strokes.json').then((m) => m.default as StrokeMap)
  }
  return cachePromise
}

export function StrokeGrid({ character, fallbackStrokes }: Props) {
  const [paths, setPaths] = useState<string[] | null>(null)

  useEffect(() => {
    let cancelled = false
    loadStrokes().then((map) => {
      if (!cancelled) setPaths(map[character] ?? null)
    })
    return () => {
      cancelled = true
    }
  }, [character])

  const count = paths?.length ?? fallbackStrokes

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        gap: 8,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <StrokeCell
          key={i}
          index={i}
          cumulative={paths ? paths.slice(0, i + 1) : null}
        />
      ))}
    </div>
  )
}

function StrokeCell({
  index,
  cumulative,
}: {
  index: number
  /** Strokes 1..i+1. `null` means we don't have the data yet. */
  cumulative: string[] | null
}) {
  return (
    <div
      style={{
        aspectRatio: '1 / 1',
        border: '1px solid var(--color-hairline)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      {cumulative && (
        <svg
          viewBox="0 0 109 109"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          {cumulative.map((d, i) => {
            const isCurrent = i === cumulative.length - 1
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isCurrent ? 1 : 0.25}
              />
            )
          })}
        </svg>
      )}
      <div
        className="mono"
        style={{
          position: 'absolute',
          top: 4,
          left: 4,
          fontSize: 9,
          color: 'var(--color-muted-2)',
        }}
      >
        {String(index + 1).padStart(2, '0')}
      </div>
    </div>
  )
}
