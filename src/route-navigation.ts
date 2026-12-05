import type { ComponentInternalInstance, ConcreteComponent } from "vue"
import { getCurrentInstance, reactive, watch } from "vue"
import type { RouteLocationMatched, RouteLocationNormalizedLoaded } from "vue-router"
import { useRoute } from "vue-router"

import type { RouteNavigation } from "./parse"
import { createRouteNavigation } from "./parse"

/**
 * When called inside a parent route component, return the prefix and the immediately nested page of the route path.
 *
 * For example, when:
 *
 * - the route path is `/orders/123/details/billing`
 * - called inside `[order_id].vue`
 *
 * it will return:
 *
 * ```
 * {
 *   prefix: "/orders/123",
 *   page: "details"
 * }
 * ```
 *
 * Throws when called outside a route component.
 * When the route stops matching the component while it stays mounted, such as in `KeepAlive` or while the next page loads in `Suspense`, `prefix` and `page` keep their last values.
 *
 * @param routeOverride Route to read instead of the one that `useRoute()` of vue-router returns, such as the route that Nuxt provides to a page.
 */
export function useRouteNavigation(routeOverride?: RouteLocationNormalizedLoaded): RouteNavigation {
  const instance = getCurrentInstance()
  if (!instance) {
    throw new Error("useRouteNavigation() must be called during component setup()")
  }

  const route = routeOverride ?? useRoute()

  const component = findRouteComponent(route.matched, instance)
  if (!component) {
    throw new Error("useRouteNavigation() must be used inside a route component.")
  }

  // Looks up records of this component only, since a layout above it can still match after the page is left.
  const findNavigation = () => {
    const routeRecord = findRouteRecord(route.matched, component)
    return routeRecord && createRouteNavigation(route.path, routeRecord.path)
  }

  const navigation = reactive(findNavigation()!)
  watch(findNavigation, nextNavigation => {
    // Keeps the last navigation while no matched record renders the component.
    if (nextNavigation) {
      Object.assign(navigation, nextNavigation)
    }
  })

  return navigation
}

/**
 * Finds the nearest component, among the component of `instance` and its ancestors, that the default view of a record of `routeRecords` renders.
 */
function findRouteComponent(
  routeRecords: RouteLocationMatched[],
  instance: ComponentInternalInstance,
) {
  for (let i = instance; i; i = i.parent!) {
    if (findRouteRecord(routeRecords, i.type)) {
      return i.type
    }
  }
  return undefined
}

/**
 * Finds the innermost record of `routeRecords` whose default view renders `component`.
 */
function findRouteRecord(routeRecords: RouteLocationMatched[], component: ConcreteComponent) {
  // Innermost route records go last.
  return routeRecords.findLast(r => r.components?.default === component)
}
