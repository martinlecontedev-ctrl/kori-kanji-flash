import { Link, useRouterState } from '@tanstack/react-router'
import { useProfile } from '@/features/profile/store'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/discover', label: 'Discover' },
  { to: '/review', label: 'Review' },
  { to: '/browse', label: 'Browse' },
] as const

export function Nav() {
  const { location } = useRouterState()
  const name = useProfile((s) => s.name)
  const initial = name[0]?.toUpperCase() ?? '?'

  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '24px 0',
        borderBottom: '1px solid var(--color-hairline)',
      }}
    >
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
        <div
          className="jp"
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'var(--color-seal)',
            color: 'var(--color-paper)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 14,
          }}
        >
          氷
        </div>
        <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: '0.02em' }}>
          Kōri
          <span
            className="jp"
            style={{ color: 'var(--color-muted)', fontWeight: 400, marginLeft: 8 }}
          >
            氷 · kanji flash
          </span>
        </div>
      </Link>

      <div style={{ display: 'flex', gap: 32, fontSize: 13, color: 'var(--color-muted)' }}>
        {LINKS.map(({ to, label }) => {
          const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
          return (
            <Link
              key={to}
              to={to}
              style={{
                transition: 'color 160ms',
                color: active ? 'var(--color-ink)' : undefined,
              }}
            >
              {label}
            </Link>
          )
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
        <span style={{ color: 'var(--color-muted)' }}>{name}</span>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'var(--color-paper-3)',
            border: '1px solid var(--color-hairline-strong)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 12,
            color: 'var(--color-muted)',
          }}
        >
          {initial}
        </div>
      </div>
    </nav>
  )
}
