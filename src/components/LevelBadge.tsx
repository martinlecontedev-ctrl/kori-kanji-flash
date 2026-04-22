import type { JlptLevel } from '@/lib/types'

type Size = 'sm' | 'md' | 'lg'

const SIZES: Record<Size, { padding: string; fontSize: number }> = {
  sm: { padding: '2px 8px', fontSize: 10 },
  md: { padding: '4px 10px', fontSize: 11 },
  lg: { padding: '6px 14px', fontSize: 13 },
}

export function LevelBadge({ level, size = 'md' }: { level: JlptLevel; size?: Size }) {
  const s = SIZES[size]
  return (
    <span
      className="mono"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: s.padding,
        fontSize: s.fontSize,
        border: '1px solid var(--color-hairline-strong)',
        letterSpacing: '0.1em',
        color: 'var(--color-ink-soft)',
        borderRadius: 2,
      }}
    >
      {level}
    </span>
  )
}
