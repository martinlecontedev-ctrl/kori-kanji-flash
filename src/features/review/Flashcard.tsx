import { KanjiGlyph } from '@/components/KanjiGlyph'
import { LevelBadge } from '@/components/LevelBadge'
import type { Kanji } from '@/lib/types'

interface Props {
  kanji: Kanji
  flipped: boolean
  onFlip: () => void
}

export function Flashcard({ kanji, flipped, onFlip }: Props) {
  return (
    <button
      onClick={onFlip}
      className="flashcard"
      style={{ background: flipped ? 'var(--color-paper-2)' : 'var(--color-paper)' }}
    >
      <CornerMark side="left">
        <LevelBadge level={kanji.level} size="sm" />
        <span
          className="mono"
          style={{ fontSize: 10, color: 'var(--color-muted-2)', letterSpacing: '0.1em' }}
        >
          {flipped ? 'ANSWER' : 'PROMPT'}
        </span>
      </CornerMark>
      <CornerMark side="right">
        <span
          className="mono"
          style={{ fontSize: 10, color: 'var(--color-muted-2)', letterSpacing: '0.1em' }}
        >
          {kanji.strokes} 画
        </span>
      </CornerMark>

      {flipped ? <FlashcardBack kanji={kanji} /> : <FlashcardFront kanji={kanji} />}
    </button>
  )
}

function CornerMark({ side, children }: { side: 'left' | 'right'; children: React.ReactNode }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 16,
        [side]: 16,
        display: 'flex',
        gap: 10,
        alignItems: 'center',
      }}
    >
      {children}
    </div>
  )
}

function FlashcardFront({ kanji }: { kanji: Kanji }) {
  return (
    <div style={{ textAlign: 'center', animation: 'fadeSlide 400ms ease' }}>
      <KanjiGlyph ch={kanji.character} size={200} />
      <div className="small" style={{ marginTop: 24, letterSpacing: '0.1em' }}>
        Space to reveal
      </div>
    </div>
  )
}

function FlashcardBack({ kanji }: { kanji: Kanji }) {
  const [primary, ...rest] = kanji.meaning.split(',').map((s) => s.trim())
  return (
    <div style={{ textAlign: 'center', padding: '0 32px', animation: 'fadeSlide 400ms ease' }}>
      <KanjiGlyph ch={kanji.character} size={80} color="var(--color-muted-2)" />
      <div className="h1" style={{ marginTop: 24, fontWeight: 400 }}>
        {primary}
      </div>
      {rest.length > 0 && (
        <div className="small" style={{ marginTop: 8 }}>
          {rest.join(', ')}
        </div>
      )}
      <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center', gap: 48 }}>
        <Reading label="ON" value={kanji.onyomi} />
        <div style={{ width: 1, background: 'var(--color-hairline)' }} />
        <Reading label="KUN" value={kanji.kunyomi} />
      </div>
    </div>
  )
}

function Reading({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        className="mono"
        style={{ fontSize: 10, color: 'var(--color-muted-2)', letterSpacing: '0.1em' }}
      >
        {label}
      </div>
      <div className="jp" style={{ fontSize: 22, marginTop: 4 }}>
        {value}
      </div>
    </div>
  )
}
