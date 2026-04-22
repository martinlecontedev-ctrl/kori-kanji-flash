import { createRoute, useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Route as RootRoute } from './__root'
import { db } from '@/db/schema'
import { KanjiGlyph } from '@/components/KanjiGlyph'
import { LevelBadge } from '@/components/LevelBadge'
import { SectionHeader } from '@/components/SectionHeader'
import { StrokeGrid } from '@/components/StrokeGrid'
import { CompoundGrid } from '@/components/Compounds'
import { ExampleSentence } from '@/components/ExampleSentence'
import { useCompounds } from '@/features/examples/compounds'
import { useSentences } from '@/features/examples/sentences'
import { useKanjiStats, type KanjiStats } from '@/features/stats/queries'
import { newCard } from '@/features/srs/scheduler'
import { formatDueIn } from '@/lib/format'
import type { JlptLevel, Kanji } from '@/lib/types'

type Filter = 'All' | JlptLevel
const FILTERS: Filter[] = ['All', 'N5', 'N4', 'N3', 'N2', 'N1']

interface BrowseSearch {
  selected?: number
  filter?: Filter
}

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/browse',
  validateSearch: (s: Record<string, unknown>): BrowseSearch => ({
    selected: typeof s.selected === 'number' ? s.selected : undefined,
    filter: FILTERS.includes(s.filter as Filter) ? (s.filter as Filter) : undefined,
  }),
  component: BrowsePage,
})

function BrowsePage() {
  const navigate = useNavigate({ from: Route.fullPath })
  const { selected, filter = 'All' } = Route.useSearch()

  const all = useLiveQuery(() => db.kanji.orderBy('id').toArray(), [])
  const filtered = useMemo(
    () => (all ?? []).filter((k) => filter === 'All' || k.level === filter),
    [all, filter],
  )

  const effectiveId = selected ?? all?.[0]?.id
  const k = useMemo(() => all?.find((x) => x.id === effectiveId), [all, effectiveId])

  const stats = useKanjiStats(effectiveId)
  const hasCard = stats.nextReviewMs !== null

  async function handleLearn() {
    if (!effectiveId || hasCard) return
    await db.cards.put(newCard(effectiveId))
  }

  if (!all || !k) return null

  return (
    <div
      style={{
        padding: '48px 0 96px',
        display: 'grid',
        gridTemplateColumns: '280px 1fr',
        gap: 64,
      }}
    >
      <Sidebar
        list={filtered}
        activeId={effectiveId}
        filter={filter}
        onSelect={(id) =>
          navigate({ search: (prev) => ({ ...prev, selected: id }), replace: true })
        }
        onFilter={(f) =>
          navigate({ search: (prev) => ({ ...prev, filter: f }), replace: true })
        }
      />

      <main>
        <Header
          kanji={k}
          hasCard={hasCard}
          onReview={() => navigate({ to: '/review' })}
          onLearn={handleLearn}
        />
        <HeroPanel kanji={k} stats={stats} />
        <Readings kanji={k} />
        <Examples kanji={k} />
      </main>
    </div>
  )
}

function Examples({ kanji }: { kanji: Kanji }) {
  const compounds = useCompounds(kanji.character)
  const sentences = useSentences(kanji.character)
  const hasCompounds = compounds && compounds.length > 0
  const hasSentences = sentences && sentences.length > 0
  if (!hasCompounds && !hasSentences) return null

  return (
    <div
      style={{
        marginTop: 56,
        paddingTop: 32,
        borderTop: '1px solid var(--color-hairline)',
      }}
    >
      <div className="eyebrow">Examples in use</div>
      <div
        className="h3"
        style={{ marginTop: 8, fontWeight: 400, color: 'var(--color-muted)' }}
      >
        Common words containing{' '}
        <span className="jp" style={{ color: 'var(--color-ink)' }}>
          {kanji.character}
        </span>
      </div>
      {hasCompounds && (
        <div style={{ marginTop: 24 }}>
          <CompoundGrid items={compounds} />
        </div>
      )}
      {hasSentences && (
        <div style={{ marginTop: 32 }}>
          <div
            className="h3"
            style={{ fontWeight: 400, color: 'var(--color-muted)', marginBottom: 16 }}
          >
            {sentences.length > 1 ? 'In sentences' : 'In a sentence'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sentences.map((s, i) => (
              <ExampleSentence key={i} sentence={s} variant="block" />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Sidebar({
  list,
  activeId,
  filter,
  onSelect,
  onFilter,
}: {
  list: Kanji[]
  activeId?: number
  filter: Filter
  onSelect: (id: number) => void
  onFilter: (f: Filter) => void
}) {
  return (
    <aside
      style={{
        borderRight: '1px solid var(--color-hairline)',
        paddingRight: 32,
        minHeight: 600,
      }}
    >
      <SectionHeader eyebrow="Browse" title="Your kanji" />

      <div style={{ display: 'flex', gap: 4, marginTop: 24, flexWrap: 'wrap' }}>
        {FILTERS.map((lv) => (
          <FilterPill
            key={lv}
            label={lv}
            active={filter === lv}
            onClick={() => onFilter(lv)}
          />
        ))}
      </div>

      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column' }}>
        {list.map((kk) => (
          <KanjiListItem
            key={kk.id}
            kanji={kk}
            active={kk.id === activeId}
            onClick={() => onSelect(kk.id)}
          />
        ))}
      </div>
    </aside>
  )
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="mono"
      style={{
        fontSize: 11,
        padding: '4px 10px',
        border: active ? '1px solid var(--color-ink)' : '1px solid var(--color-hairline)',
        color: active ? 'var(--color-ink)' : 'var(--color-muted)',
        letterSpacing: '0.1em',
        transition: 'all 200ms',
      }}
    >
      {label}
    </button>
  )
}

function KanjiListItem({
  kanji,
  active,
  onClick,
}: {
  kanji: Kanji
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 0',
        borderBottom: '1px solid var(--color-hairline)',
        textAlign: 'left',
        background: active ? 'var(--color-paper-2)' : 'transparent',
        paddingLeft: active ? 12 : 0,
        marginLeft: active ? -12 : 0,
        paddingRight: active ? 12 : 0,
        marginRight: active ? -12 : 0,
        transition: 'all 200ms',
      }}
    >
      <KanjiGlyph
        ch={kanji.character}
        size={28}
        color={active ? 'var(--color-ink)' : 'var(--color-ink-soft)'}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            color: active ? 'var(--color-ink)' : 'var(--color-ink-soft)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {kanji.meaning.split(',')[0]}
        </div>
        <div
          className="mono"
          style={{
            fontSize: 10,
            color: 'var(--color-muted-2)',
            letterSpacing: '0.05em',
            marginTop: 2,
          }}
        >
          {kanji.onyomi.split(',')[0].trim() || '—'}
        </div>
      </div>
      <LevelBadge level={kanji.level} size="sm" />
    </button>
  )
}

function Header({
  kanji,
  hasCard,
  onReview,
  onLearn,
}: {
  kanji: Kanji
  hasCard: boolean
  onReview: () => void
  onLearn: () => void
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <LevelBadge level={kanji.level} size="lg" />
          <div className="mono small" style={{ fontSize: 11 }}>
            JLPT {kanji.level}
            {kanji.frequency !== undefined && ` · frequency #${kanji.frequency}`}
          </div>
          {!hasCard && (
            <div className="mono small" style={{ fontSize: 11, color: 'var(--color-muted-2)' }}>
              · not in your library
            </div>
          )}
        </div>
        <div
          className="h3"
          style={{ marginTop: 16, fontWeight: 400, color: 'var(--color-muted)' }}
        >
          {kanji.meaning}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-ghost">
          <span style={{ color: 'var(--color-muted)' }}>☆</span> Star
        </button>
        {hasCard ? (
          <button className="btn" onClick={onReview}>
            Review now
          </button>
        ) : (
          <button className="btn btn-primary" onClick={onLearn}>
            Learn this kanji
          </button>
        )}
      </div>
    </div>
  )
}

function HeroPanel({ kanji, stats }: { kanji: Kanji; stats: KanjiStats }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        marginTop: 40,
        border: '1px solid var(--color-hairline)',
      }}
    >
      <div
        style={{
          padding: '56px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRight: '1px solid var(--color-hairline)',
          background: 'var(--color-paper-2)',
        }}
      >
        <KanjiGlyph ch={kanji.character} size={260} />
      </div>
      <div style={{ padding: '32px 40px' }}>
        <StrokeOrder kanji={kanji} />
        <SrsPanel stats={stats} />
      </div>
    </div>
  )
}

function StrokeOrder({ kanji }: { kanji: Kanji }) {
  return (
    <>
      <div className="eyebrow">Stroke order</div>
      <div style={{ marginTop: 16 }}>
        <StrokeGrid character={kanji.character} fallbackStrokes={kanji.strokes} />
      </div>
      <div className="small" style={{ marginTop: 16, fontStyle: 'italic' }}>
        {kanji.strokes} strokes
        {kanji.radical && (
          <>
            {' · radical '}
            <span className="jp" style={{ fontSize: 16, color: 'var(--color-ink)' }}>
              {kanji.radical}
            </span>
          </>
        )}
      </div>
    </>
  )
}

function SrsPanel({ stats }: { stats: KanjiStats }) {
  return (
    <div
      style={{
        marginTop: 32,
        paddingTop: 24,
        borderTop: '1px solid var(--color-hairline)',
      }}
    >
      <div className="eyebrow">SRS state</div>
      <div style={{ marginTop: 12, display: 'flex', gap: 24 }}>
        <SrsTile label="seen" value={stats.seen} />
        <SrsTile
          label="accuracy"
          value={stats.accuracyPct ?? '—'}
          suffix={stats.accuracyPct !== null ? '%' : undefined}
        />
        <SrsTile
          label="next review"
          value={stats.nextReviewMs !== null ? formatDueIn(stats.nextReviewMs) : '—'}
        />
      </div>
    </div>
  )
}

function SrsTile({
  label,
  value,
  suffix,
}: {
  label: string
  value: number | string
  suffix?: string
}) {
  return (
    <div>
      <div className="num" style={{ fontSize: 20 }}>
        {value}
        {suffix && <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>{suffix}</span>}
      </div>
      <div className="small">{label}</div>
    </div>
  )
}

function Readings({ kanji }: { kanji: Kanji }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: 40 }}>
      <ReadingColumn
        eyebrow="音読み · ON'YOMI"
        value={kanji.onyomi}
        hint="Chinese-derived reading, used in compound words with other kanji."
        side="left"
      />
      <ReadingColumn
        eyebrow="訓読み · KUN'YOMI"
        value={kanji.kunyomi}
        hint="Native Japanese reading, usually when the kanji stands alone."
        side="right"
      />
    </div>
  )
}

function ReadingColumn({
  eyebrow,
  value,
  hint,
  side,
}: {
  eyebrow: string
  value: string
  hint: string
  side: 'left' | 'right'
}) {
  return (
    <div
      style={{
        padding: side === 'left' ? '0 40px 0 0' : '0 0 0 40px',
        borderRight: side === 'left' ? '1px solid var(--color-hairline)' : undefined,
      }}
    >
      <div className="mono small" style={{ fontSize: 11, color: 'var(--color-muted-2)' }}>
        {eyebrow}
      </div>
      <div className="jp" style={{ fontSize: 42, marginTop: 12, letterSpacing: '0.05em' }}>
        {value || '—'}
      </div>
      <div className="small" style={{ marginTop: 8, fontStyle: 'italic', maxWidth: 320 }}>
        {hint}
      </div>
    </div>
  )
}
