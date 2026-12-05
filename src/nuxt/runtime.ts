import { useRoute } from "nuxt/app"

import type { RouteNavigation } from "../route-navigation"
import { useRouteNavigation as useRouteNavigationOfRoute } from "../route-navigation"

/**
 * Composable that returns the path prefix and the nested page for the Nuxt page that calls it, as `useRouteNavigation` of `vue-router-navigation` does.
 *
 * It reads the route that Nuxt provides to the page, which keeps the route the page shows while the next page loads or transitions.
 */
export function useRouteNavigation(): RouteNavigation {
  return useRouteNavigationOfRoute(useRoute())
}
