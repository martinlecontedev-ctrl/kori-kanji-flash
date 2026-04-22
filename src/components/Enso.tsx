import type { CSSProperties, ReactNode } from 'react'

interface EnsoProps {
  size?: number
  stroke?: number
  progress?: number
  color?: string
  track?: string
  children?: ReactNode
}

export function Enso({
  size = 180,
  stroke = 3,
  progress = 0.6,
  color = 'var(--color-ink)',
  track = 'var(--color-hairline)',
  children,
}: EnsoProps) {
  const r = (size - stroke) / 2
  const cx = size / 2
  const cy = size / 2
  const circ = 2 * Math.PI * r
  const dash = circ * progress

  const labelStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  }

  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        style={{ display: 'block', transform: 'rotate(-90deg)' }}
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          style={{ transition: 'stroke-dasharray 600ms ease' }}
        />
      </svg>
      <div style={labelStyle}>{children}</div>
    </div>
  )
}
