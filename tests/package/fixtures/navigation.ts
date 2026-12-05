// A consumer module of the package: its composable infers the return type from the package, so that its declaration must name the type.

import { useRouteNavigation } from "vue-router-navigation"

export function useOrderNavigation() {
  return useRouteNavigation()
}
