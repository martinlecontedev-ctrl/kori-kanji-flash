import { createRoute, Link } from '@tanstack/react-router'
import { Route as RootRoute } from './__root'
import { Enso } from '@/components/Enso'
import { KanjiGlyph } from '@/components/KanjiGlyph'
import { LevelBadge } from '@/components/LevelBadge'
import { CtaCard } from '@/components/CtaCard'
import { useProfile } from '@/features/profile/store'
import {
  useDueCount,
  useLearnedToday,
  useLevelProgress,
  useNextDueIn,
  useRecentKanji,
  useRetention30d,
  useStreak,
  useTotalLearned,
} from '@/features/stats/queries'
import { formatNextWave, formatSinceDate, formatTodayJp } from '@/lib/format'
import type { JlptLevel, Kanji } from '@/lib/types'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/',
  component: HomePage,
})

const LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']
const TOTAL_JOYO = 2136

function HomePage() {
  const { name, dailyGoal, currentLevel } = useProfile()
  const dueCount = useDueCount()
  const totalLearned = useTotalLearned()
  const learnedToday = useLearnedToday()
  const { streak, since } = useStreak()
  const retention = useRetention30d()
  const recent = useRecentKanji(6)
  const levelProgress = useLevelProgress()
  const nextDueHours = useNextDueIn()

  const remainingGoal = Math.max(0, dailyGoal - learnedToday)
  const dailyProgress = dailyGoal > 0 ? Math.min(1, learnedToday / dailyGoal) : 0

  return (
    <div>
      <Hero
        name={name}
        dueCount={dueCount}
        remainingGoal={remainingGoal}
        learnedToday={learnedToday}
        dailyGoal={dailyGoal}
        dailyProgress={dailyProgress}
      />

      <hr className="hr" />

      <section style={{ padding: '40px 0' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            border: '1px solid var(--color-hairline)',
          }}
        >
          <div style={{ borderRight: '1px solid var(--color-hairline)' }}>
            <CtaCard
              to="/discover"
              eyebrow="Discover"
              title="Learn new kanji"
              description={`${remainingGoal} remaining in your daily goal`}
              glyph="新"
              tone="accent"
              action="Begin session"
            />
          </div>
          <CtaCard
            to="/review"
            eyebrow="Review"
            title="Strengthen memory"
            description={`${dueCount} cards scheduled for today`}
            glyph="復"
            tone="ink"
            action="Start review"
          />
        </div>
      </section>

      <StatsRow
        streak={streak}
        since={since}
        totalLearned={totalLearned}
        dueCount={dueCount}
        nextDueHours={nextDueHours}
        retention={retention}
      />

      <section
        style={{
          padding: '24px 0 96px',
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 80,
        }}
      >
        <JlptProgress currentLevel={currentLevel} progress={levelProgress} />
        <RecentKanji recent={recent} />
      </section>
    </div>
  )
}

function Hero({
  name,
  dueCount,
  remainingGoal,
  learnedToday,
  dailyGoal,
  dailyProgress,
}: {
  name: string
  dueCount: number
  remainingGoal: number
  learnedToday: number
  dailyGoal: number
  dailyProgress: number
}) {
  return (
    <section style={{ padding: '64px 0 40px' }}>
      <div className="eyebrow">{formatTodayJp()}</div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.3fr 1fr',
          gap: 64,
          alignItems: 'end',
          marginTop: 16,
        }}
      >
        <div>
          <h1 className="h1" style={{ margin: 0 }}>
            おかえり, {name}.
          </h1>
          <p className="body" style={{ marginTop: 12, maxWidth: 520 }}>
            You have <Strong>{dueCount} cards</Strong> waiting to be reviewed and{' '}
            <Strong>{remainingGoal} new kanji</Strong> left in today's goal. Take your time.
          </p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Enso size={180} stroke={2} progress={dailyProgress} color="var(--color-accent)">
            <div className="eyebrow" style={{ fontSize: 10 }}>
              Today
            </div>
            <div className="num" style={{ fontSize: 32, marginTop: 6 }}>
              {learnedToday}
              <span style={{ color: 'var(--color-muted)' }}>/{dailyGoal}</span>
            </div>
            <div className="small" style={{ marginTop: 2 }}>
              learned
            </div>
          </Enso>
        </div>
      </div>
    </section>
  )
}

function Strong({ children }: { children: React.ReactNode }) {
  return <strong style={{ color: 'var(--color-ink)' }}>{children}</strong>
}

function StatsRow({
  streak,
  since,
  totalLearned,
  dueCount,
  nextDueHours,
  retention,
}: {
  streak: number
  since?: Date
  totalLearned: number
  dueCount: number
  nextDueHours: number | null
  retention: { pct: number; hasData: boolean }
}) {
  return (
    <section style={{ padding: '0 0 40px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          borderTop: '1px solid var(--color-hairline)',
          borderBottom: '1px solid var(--color-hairline)',
        }}
      >
        <StatTile label="Day streak" value={streak} footer={formatSinceDate(since)} first>
          {streak > 0 && (
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'var(--color-seal)',
              }}
            />
          )}
        </StatTile>
        <StatTile
          label="Kanji learned"
          value={totalLearned}
          footer={`of ${TOTAL_JOYO.toLocaleString()} jōyō`}
        />
        <StatTile label="Due today" value={dueCount} footer={formatNextWave(nextDueHours)} />
        <StatTile
          label="Retention · 30d"
          value={retention.hasData ? retention.pct : '—'}
          suffix={retention.hasData ? '%' : undefined}
          footer={retention.hasData ? 'across recent reviews' : 'review to start tracking'}
          last
        />
      </div>
    </section>
  )
}

function StatTile({
  label,
  value,
  suffix,
  footer,
  first,
  last,
  children,
}: {
  label: string
  value: number | string
  suffix?: string
  footer: string
  first?: boolean
  last?: boolean
  children?: React.ReactNode
}) {
  const pl = first ? 0 : 24
  const pr = last ? 0 : 24
  return (
    <div
      style={{
        padding: `32px ${pr}px 32px ${pl}px`,
        borderRight: last ? undefined : '1px solid var(--color-hairline)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <div className="num" style={{ fontSize: 48, lineHeight: 1 }}>
          {value}
          {suffix && <span style={{ fontSize: 24, color: 'var(--color-muted)' }}>{suffix}</span>}
        </div>
        {children}
      </div>
      <div className="eyebrow" style={{ marginTop: 12 }}>
        {label}
      </div>
      <div className="small" style={{ marginTop: 6 }}>
        {footer}
      </div>
    </div>
  )
}

function JlptProgress({
  currentLevel,
  progress,
}: {
  currentLevel: JlptLevel
  progress: Record<JlptLevel, { done: number; total: number }>
}) {
  return (
    <div>
      <div className="eyebrow">JLPT progress</div>
      <div className="h3" style={{ marginTop: 8, marginBottom: 24, fontWeight: 400 }}>
        Currently studying · <span className="mono">{currentLevel}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {LEVELS.map((lv) => (
          <JlptRow
            key={lv}
            level={lv}
            done={progress[lv].done}
            total={progress[lv].total}
            active={lv === currentLevel}
          />
        ))}
      </div>
    </div>
  )
}

function JlptRow({
  level,
  done,
  total,
  active,
}: {
  level: JlptLevel
  done: number
  total: number
  active: boolean
}) {
  const pct = total > 0 ? done / total : 0
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '48px 1fr 120px',
        alignItems: 'center',
        gap: 24,
      }}
    >
      <div
        className="mono"
        style={{
          fontSize: 13,
          color: active ? 'var(--color-ink)' : 'var(--color-muted-2)',
          fontWeight: active ? 600 : 400,
        }}
      >
        {level}
      </div>
      <div style={{ position: 'relative', height: 2, background: 'var(--color-hairline)' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${pct * 100}%`,
            background: active ? 'var(--color-accent)' : 'var(--color-ink-soft)',
            transition: 'width 800ms ease',
          }}
        />
      </div>
      <div
        className="num"
        style={{
          fontSize: 12,
          textAlign: 'right',
          color: active ? 'var(--color-ink)' : 'var(--color-muted)',
        }}
      >
        {done} / {total}
      </div>
    </div>
  )
}

function RecentKanji({ recent }: { recent: Kanji[] }) {
  return (
    <div>
      <div className="eyebrow">Recently learned</div>
      <div className="h3" style={{ marginTop: 8, marginBottom: 24, fontWeight: 400 }}>
        {recent.length > 0 ? `Last ${recent.length} kanji` : 'No activity yet'}
      </div>
      {recent.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1,
            background: 'var(--color-hairline)',
            border: '1px solid var(--color-hairline)',
          }}
        >
          {recent.map((k) => (
            <Link
              key={k.id}
              to="/browse"
              search={{ selected: k.id }}
              className="hover-cell"
              style={{
                padding: '20px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 8,
              }}
            >
              <KanjiGlyph ch={k.character} size={42} />
              <div className="small" style={{ fontSize: 11 }}>
                {k.meaning.split(',')[0]}
              </div>
              <LevelBadge level={k.level} size="sm" />
            </Link>
          ))}
        </div>
      ) : (
        <div
          style={{
            padding: '40px 24px',
            border: '1px solid var(--color-hairline)',
            textAlign: 'center',
          }}
        >
          <div className="small">Start a Discover session to add your first kanji.</div>
        </div>
      )}
    </div>
  )
}
