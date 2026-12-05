/**
 * @param routePath Actual route path, such as `/orders/123/details/billing`
 * @param routeRecordPath Parent route definition path, possibly including placeholders, such as `/orders/:id`
 */
export function createRouteNavigation(routePath: string, routeRecordPath: string) {
  // TODO: micro-optimize
  const segment = routeRecordPath.replace(/\/$/, "").split("/").length
  const parts = routePath.split("/")
  const prefix = parts.slice(0, segment).join("/")
  const page = parts[segment] || undefined
  return { prefix, page }
}
