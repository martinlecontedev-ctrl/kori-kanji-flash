import type { ReactNode } from 'react'

interface Props {
  eyebrow: string
  /** Big Japanese glyph displayed above the title. */
  glyph: string
  /** Tint of the glyph — accent for "success", muted for "nothing yet". */
  glyphColor?: 'muted' | 'accent'
  title: string
  description: ReactNode
  /** Action buttons rendered below the description. */
  children?: ReactNode
}

export function EmptyState({ eyebrow, glyph, glyphColor = 'muted', title, description, children }: Props) {
  const color = glyphColor === 'accent' ? 'var(--color-accent)' : 'var(--color-muted)'

  return (
    <div
      style={{
        padding: '96px 0',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div className="eyebrow">{eyebrow}</div>
      <div className="jp" style={{ fontSize: 120, marginTop: 24, color }}>
        {glyph}
      </div>
      <h1 className="h1" style={{ marginTop: 24, fontWeight: 400 }}>
        {title}
      </h1>
      <p className="body" style={{ marginTop: 12, maxWidth: 420 }}>
        {description}
      </p>
      {children && <div style={{ marginTop: 40, display: 'flex', gap: 12 }}>{children}</div>}
    </div>
  )
}
