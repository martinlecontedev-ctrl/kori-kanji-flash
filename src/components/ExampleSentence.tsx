import type { Sentence } from '@/features/examples/sentences'

interface Props {
  sentence: Sentence
  variant?: 'block' | 'list'
}

export function ExampleSentence({ sentence, variant = 'block' }: Props) {
  if (variant === 'list') {
    // Vertical list item — matches the border-left style used in Discover.
    return (
      <div
        style={{
          borderLeft: '1px solid var(--color-hairline-strong)',
          paddingLeft: 20,
        }}
      >
        <div className="jp" style={{ fontSize: 22, letterSpacing: '0.02em', lineHeight: 1.4 }}>
          {sentence.jp}
        </div>
        <div className="body" style={{ marginTop: 6 }}>
          {sentence.en}
        </div>
      </div>
    )
  }

  // Block variant — full-width panel used in Browse under the compounds grid.
  return (
    <div
      style={{
        padding: '24px 28px',
        border: '1px solid var(--color-hairline)',
        background: 'var(--color-paper)',
      }}
    >
      <div className="jp" style={{ fontSize: 26, letterSpacing: '0.02em', lineHeight: 1.4 }}>
        {sentence.jp}
      </div>
      <div className="body" style={{ marginTop: 10 }}>
        {sentence.en}
      </div>
    </div>
  )
}
