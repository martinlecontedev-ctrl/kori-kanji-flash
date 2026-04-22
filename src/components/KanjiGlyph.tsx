interface KanjiGlyphProps {
  ch: string
  size?: number
  color?: string
}

export function KanjiGlyph({ ch, size = 120, color = 'var(--color-ink)' }: KanjiGlyphProps) {
  return (
    <span
      className="jp"
      style={{
        fontSize: size,
        lineHeight: 1,
        color,
        fontWeight: 400,
        display: 'inline-block',
      }}
    >
      {ch}
    </span>
  )
}
