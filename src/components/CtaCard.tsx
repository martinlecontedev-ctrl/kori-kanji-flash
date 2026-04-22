import { Link } from '@tanstack/react-router'
import { KanjiGlyph } from './KanjiGlyph'

type LinkProps = Parameters<typeof Link>[0]

interface Props {
  to: LinkProps['to']
  eyebrow: string
  title: string
  description: string
  glyph: string
  /** Color for the glyph watermark and the action chevron. */
  tone: 'accent' | 'ink'
  action: string
}

export function CtaCard({ to, eyebrow, title, description, glyph, tone, action }: Props) {
  const color = tone === 'accent' ? 'var(--color-accent)' : 'var(--color-ink)'

  return (
    <Link to={to} className="cta-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <div className="h2" style={{ marginTop: 8 }}>
            {title}
          </div>
          <div className="body" style={{ marginTop: 8 }}>
            {description}
          </div>
        </div>
        <KanjiGlyph ch={glyph} size={72} color={color} />
      </div>
      <div
        style={{
          marginTop: 32,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color,
          fontSize: 13,
          fontWeight: 500,
        }}
      >
        {action}
        <span style={{ letterSpacing: '0.2em' }}>→</span>
      </div>
    </Link>
  )
}
