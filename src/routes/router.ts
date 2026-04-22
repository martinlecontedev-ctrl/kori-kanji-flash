import { createRouter } from '@tanstack/react-router'
import { Route as RootRoute } from './__root'
import { Route as IndexRoute } from './index'
import { Route as DiscoverRoute } from './discover'
import { Route as ReviewRoute } from './review'
import { Route as BrowseRoute } from './browse'

const routeTree = RootRoute.addChildren([
  IndexRoute,
  DiscoverRoute,
  ReviewRoute,
  BrowseRoute,
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
