import { Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { Nav } from '@/components/Nav'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  const { location } = useRouterState()

  return (
    <div className="page">
      <div className="container-kori">
        <Nav />
      </div>
      <div className="container-kori">
        <div key={location.pathname} className="view-enter">
          <Outlet />
        </div>
      </div>
      <footer style={{ borderTop: '1px solid var(--color-hairline)', marginTop: 'auto' }}>
        <div
          className="container-kori"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '24px 40px',
          }}
        >
          <div className="small mono" style={{ fontSize: 11, letterSpacing: '0.1em' }}>
            KŌRI · v0.1 · 氷
          </div>
          <div className="small" style={{ fontSize: 11 }}>
            Spaced repetition, at your pace.
          </div>
        </div>
      </footer>
    </div>
  )
}
