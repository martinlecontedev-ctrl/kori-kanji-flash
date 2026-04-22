import { createRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Route as RootRoute } from './__root'
import { db } from '@/db/schema'
import { EmptyState } from '@/components/EmptyState'
import { KanjiGlyph } from '@/components/KanjiGlyph'
import { LevelBadge } from '@/components/LevelBadge'
import { SectionHeader } from '@/components/SectionHeader'
import { CompoundList } from '@/components/Compounds'
import { ExampleSentence } from '@/components/ExampleSentence'
import { useCompounds } from '@/features/examples/compounds'
import { useSentences } from '@/features/examples/sentences'
import { pickDiscoverQueue } from '@/features/discover/queue'
import { newCard } from '@/features/srs/scheduler'
import { useProfile } from '@/features/profile/store'
import type { Kanji } from '@/lib/types'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/discover',
  component: DiscoverPage,
})

type Stage = 'intro' | 'breakdown' | 'example' | 'added'
const STAGES: Stage[] = ['intro', 'breakdown', 'example', 'added']

const STAGE_LABELS: Record<Stage, string> = {
  intro: 'Meaning',
  breakdown: 'Readings',
  example: 'Example',
  added: 'Save',
}

function DiscoverPage() {
  const navigate = useNavigate()
  const currentLevel = useProfile((s) => s.currentLevel)

  const [queue, setQueue] = useState<Kanji[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [stage, setStage] = useState<Stage>('intro')

  useEffect(() => {
    let cancelled = false
    pickDiscoverQueue(currentLevel).then((q) => {
      if (!cancelled) setQueue(q)
    })
    return () => {
      cancelled = true
    }
  }, [currentLevel])

  const k = queue?.[idx]

  async function advance() {
    if (!k || !queue) return
    if (stage !== 'added') {
      // Persist the card when we arrive at "added".
      if (stage === 'example') await db.cards.put(newCard(k.id))
      setStage(STAGES[STAGES.indexOf(stage) + 1])
      return
    }
    if (idx < queue.length - 1) {
      setIdx(idx + 1)
      setStage('intro')
    } else {
      navigate({ to: '/' })
    }
  }

  if (!queue) return null

  if (queue.length === 0) {
    return (
      <EmptyState
        eyebrow="Discover"
        glyph="全"
        title="Nothing new to learn right now."
        description="Every kanji in your library has already been added. Focus on your reviews for now."
      >
        <button className="btn" onClick={() => navigate({ to: '/' })}>
          Back to home
        </button>
        <button className="btn btn-primary" onClick={() => navigate({ to: '/review' })}>
          Start review →
        </button>
      </EmptyState>
    )
  }

  if (!k) return null

  return (
    <div style={{ padding: '48px 0 96px' }}>
      <Header
        current={idx + 1}
        total={queue.length}
        onEnd={() => navigate({ to: '/' })}
      />

      <ProgressDots count={queue.length} current={idx} />

      <StageTabs stage={stage} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          gap: 80,
          marginTop: 64,
          minHeight: 420,
        }}
      >
        <Hero kanji={k} stage={stage} cardKey={`${idx}-${stage}`} />
        <StageContent kanji={k} stage={stage} />
      </div>

      <Footer
        stage={stage}
        idx={idx}
        total={queue.length}
        onBack={() => setStage(STAGES[STAGES.indexOf(stage) - 1])}
        onNext={advance}
      />
    </div>
  )
}

function Header({ current, total, onEnd }: { current: number; total: number; onEnd: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <SectionHeader
        eyebrow={`Discover · session ${current} of ${total}`}
        title="Meet a new kanji"
      />
      <button className="btn btn-ghost" onClick={onEnd}>
        <span style={{ color: 'var(--color-muted)' }}>Esc</span>
        <span>End session</span>
      </button>
    </div>
  )
}

function ProgressDots({ count, current }: { count: number; current: number }) {
  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 32 }}>
      {Array.from({ length: count }).map((_, i) => {
        const bg =
          i < current
            ? 'var(--color-ink)'
            : i === current
              ? 'var(--color-accent)'
              : 'var(--color-hairline)'
        return (
          <div
            key={i}
            style={{ height: 2, flex: 1, background: bg, transition: 'background 400ms' }}
          />
        )
      })}
    </div>
  )
}

function StageTabs({ stage }: { stage: Stage }) {
  const activeIdx = STAGES.indexOf(stage)
  return (
    <div
      style={{
        display: 'flex',
        gap: 40,
        marginTop: 40,
        borderBottom: '1px solid var(--color-hairline)',
      }}
    >
      {STAGES.map((s, i) => {
        const active = s === stage
        const done = activeIdx > i
        const color = active
          ? 'var(--color-ink)'
          : done
            ? 'var(--color-muted)'
            : 'var(--color-muted-2)'
        return (
          <div
            key={s}
            style={{
              padding: '12px 0',
              borderBottom: active ? '1px solid var(--color-ink)' : '1px solid transparent',
              marginBottom: -1,
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-mono)',
              color,
              transition: 'all 200ms',
            }}
          >
            0{i + 1} · {STAGE_LABELS[s]}
          </div>
        )
      })}
    </div>
  )
}

function Hero({ kanji, stage, cardKey }: { kanji: Kanji; stage: Stage; cardKey: string }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 24,
      }}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <LevelBadge level={kanji.level} />
        <div className="mono small" style={{ fontSize: 11 }}>
          {kanji.strokes} strokes
        </div>
        {kanji.frequency !== undefined && (
          <div className="mono small" style={{ fontSize: 11 }}>
            · freq #{kanji.frequency}
          </div>
        )}
      </div>
      <div key={cardKey} style={{ animation: 'fadeSlide 600ms ease' }}>
        <KanjiGlyph
          ch={kanji.character}
          size={280}
          color={stage === 'added' ? 'var(--color-accent)' : 'var(--color-ink)'}
        />
      </div>
      {stage === 'added' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--color-accent)' }}>
          <div style={{ width: 16, height: 1, background: 'var(--color-accent)' }} />
          <span className="eyebrow" style={{ color: 'var(--color-accent)' }}>
            Added to review queue
          </span>
        </div>
      )}
    </div>
  )
}

function StageContent({ kanji, stage }: { kanji: Kanji; stage: Stage }) {
  return (
    <div style={{ paddingTop: 20 }}>
      {stage === 'intro' && <MeaningStage kanji={kanji} />}
      {stage === 'breakdown' && <ReadingsStage kanji={kanji} />}
      {stage === 'example' && <ExampleStage kanji={kanji} />}
      {stage === 'added' && <AddedStage kanji={kanji} />}
    </div>
  )
}

function ExampleStage({ kanji }: { kanji: Kanji }) {
  const compounds = useCompounds(kanji.character)
  const sentences = useSentences(kanji.character)
  const hasCompounds = compounds && compounds.length > 0
  const hasSentences = sentences && sentences.length > 0

  return (
    <div style={{ animation: 'fadeSlide 500ms ease' }}>
      <div className="eyebrow">In context</div>
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {hasSentences &&
          sentences.map((s, i) => (
            <ExampleSentence key={i} sentence={s} variant="list" />
          ))}
        {hasCompounds && <CompoundList items={compounds.slice(0, 2)} />}
        {!hasSentences && !hasCompounds && (
          <div className="small" style={{ fontStyle: 'italic' }}>
            No examples found for this kanji yet.
          </div>
        )}
      </div>
    </div>
  )
}

function MeaningStage({ kanji }: { kanji: Kanji }) {
  const [primary, ...rest] = kanji.meaning.split(',').map((s) => s.trim())
  return (
    <div style={{ animation: 'fadeSlide 500ms ease' }}>
      <div className="eyebrow">Meaning</div>
      <h2 className="h1" style={{ marginTop: 16, lineHeight: 1.15, maxWidth: 420 }}>
        {primary}
      </h2>
      {rest.length > 0 && (
        <div className="body" style={{ marginTop: 16, color: 'var(--color-muted)' }}>
          also: {rest.join(', ')}
        </div>
      )}
      <div
        style={{
          marginTop: 48,
          paddingTop: 24,
          borderTop: '1px solid var(--color-hairline)',
        }}
      >
        <div className="small" style={{ lineHeight: 1.7, maxWidth: 400 }}>
          Take a moment to absorb the shape. Notice its balance and proportions — kanji carry
          meaning through form before sound.
        </div>
      </div>
    </div>
  )
}

function ReadingsStage({ kanji }: { kanji: Kanji }) {
  return (
    <div style={{ animation: 'fadeSlide 500ms ease' }}>
      <div className="eyebrow">Readings</div>
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Reading
          eyebrow="音読み · ON'YOMI"
          value={kanji.onyomi}
          hint="Chinese-derived reading, used in compounds"
        />
        <Reading
          eyebrow="訓読み · KUN'YOMI"
          value={kanji.kunyomi}
          hint="Native Japanese reading, used alone"
        />
      </div>
    </div>
  )
}

function Reading({ eyebrow, value, hint }: { eyebrow: string; value: string; hint: string }) {
  return (
    <div>
      <div className="mono small" style={{ fontSize: 11, color: 'var(--color-muted-2)' }}>
        {eyebrow}
      </div>
      <div className="jp" style={{ fontSize: 36, marginTop: 8, letterSpacing: '0.05em' }}>
        {value || '—'}
      </div>
      <div className="small" style={{ marginTop: 4, fontStyle: 'italic' }}>
        {hint}
      </div>
    </div>
  )
}

function AddedStage({ kanji }: { kanji: Kanji }) {
  return (
    <div style={{ animation: 'fadeSlide 500ms ease' }}>
      <div className="eyebrow">Saved to queue</div>
      <div className="h2" style={{ marginTop: 16, fontWeight: 400, lineHeight: 1.3 }}>
        You'll see <span className="jp">{kanji.character}</span> again shortly, then tomorrow, then
        further out as memory stabilises.
      </div>
      <div className="body" style={{ marginTop: 20, maxWidth: 420 }}>
        Spaced repetition works best when you trust the schedule. Don't cram.
      </div>
      <div style={{ marginTop: 40, display: 'flex', gap: 16, fontSize: 13 }}>
        <ScheduleCell label="Next review" value="soon" />
        <ScheduleCell label="Then" value="tomorrow" />
        <ScheduleCell label="Then" value="days out" />
      </div>
    </div>
  )
}

function ScheduleCell({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ flex: 1, padding: '16px 0', borderTop: '1px solid var(--color-hairline)' }}>
      <div className="eyebrow">{label}</div>
      <div className="num" style={{ marginTop: 8, fontSize: 18 }}>
        {value}
      </div>
    </div>
  )
}

function Footer({
  stage,
  idx,
  total,
  onBack,
  onNext,
}: {
  stage: Stage
  idx: number
  total: number
  onBack: () => void
  onNext: () => void
}) {
  const hint =
    stage === 'added'
      ? idx < total - 1
        ? `Next: kanji ${idx + 2} of ${total}`
        : 'Session complete'
      : `Step ${STAGES.indexOf(stage) + 1} of ${STAGES.length}`

  const nextLabel =
    stage === 'intro'
      ? 'Show readings'
      : stage === 'breakdown'
        ? 'See examples'
        : stage === 'example'
          ? 'Add to queue'
          : idx < total - 1
            ? 'Next kanji →'
            : 'Finish session'

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 80,
        paddingTop: 32,
        borderTop: '1px solid var(--color-hairline)',
      }}
    >
      <div className="small">{hint}</div>
      <div style={{ display: 'flex', gap: 12 }}>
        {(stage === 'breakdown' || stage === 'example') && (
          <button className="btn" onClick={onBack}>
            Back
          </button>
        )}
        <button className="btn btn-primary" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
    </div>
  )
}
