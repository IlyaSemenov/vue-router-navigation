import { afterEach, expect, test } from "bun:test"

import type { App } from "vue"
import { createApp, defineComponent, h, nextTick } from "vue"
import type { Router, RouteRecordRaw, RouteRecordSingleView } from "vue-router"
import { createMemoryHistory, createRouter, RouterView } from "vue-router"

import type { RouteNavigation } from "./parse"
import { useRouteNavigation } from "./route-navigation"

let app: App | undefined
/** Navigation that the last mounted `Order` got from `useRouteNavigation`. */
let navigation: RouteNavigation | undefined

const Order = defineComponent({
  setup() {
    navigation = useRouteNavigation()
    return () => h(RouterView)
  },
})
const Page = defineComponent({ render: () => null })

const Shop = defineComponent({ render: () => h(RouterView) })

/** Routes of an order with nested pages under a shop layout, which puts another route record before the order in `route.matched`. */
function createShopRoutes(order: RouteRecordSingleView["component"]): RouteRecordRaw[] {
  return [
    {
      path: "/shop",
      component: Shop,
      children: [
        {
          path: "orders/:id",
          component: order,
          children: [
            { path: "", component: Page },
            { path: "details", component: Page },
            { path: "tracking", component: Page },
          ],
        },
      ],
    },
  ]
}

async function mountRoutes(routes: RouteRecordRaw[], path: string): Promise<Router> {
  const router = createRouter({ history: createMemoryHistory(), routes })
  // Navigating before the app installs the router skips its initial navigation to the empty location of the memory history.
  await router.push(path)
  app = createApp({ render: () => h(RouterView) }).use(router)
  app.mount(document.createElement("div"))
  return router
}

/** Navigates to `path` and waits until the app renders it. */
async function navigate(router: Router, path: string) {
  await router.push(path)
  await nextTick()
}

function readNavigation() {
  return { prefix: navigation?.prefix, page: navigation?.page }
}

afterEach(() => {
  app?.unmount()
  app = undefined
  navigation = undefined
})

test("follows navigation between the nested pages", async () => {
  const router = await mountRoutes(createShopRoutes(Order), "/shop/orders/123")
  expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: undefined })

  await navigate(router, "/shop/orders/123/details")
  expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: "details" })

  await navigate(router, "/shop/orders/123/tracking")
  expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: "tracking" })

  await navigate(router, "/shop/orders/123")
  expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: undefined })
})

test("finds a lazy route component", async () => {
  const router = await mountRoutes(
    createShopRoutes(() => Promise.resolve({ default: Order })),
    "/shop/orders/123/details",
  )
  expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: "details" })

  await navigate(router, "/shop/orders/123/tracking")
  expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: "tracking" })
})
