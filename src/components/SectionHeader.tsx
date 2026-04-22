import type { ReactNode } from 'react'

interface Props {
  eyebrow: string
  title: ReactNode
  /** Dim the title text (matches the prototype's muted variant). */
  muted?: boolean
}

export function SectionHeader({ eyebrow, title, muted }: Props) {
  return (
    <>
      <div className="eyebrow">{eyebrow}</div>
      <div
        className="h3"
        style={{
          marginTop: 8,
          fontWeight: 400,
          color: muted ? 'var(--color-muted)' : undefined,
        }}
      >
        {title}
      </div>
    </>
  )
}
