import type { Mock } from "bun:test"
import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test"

import type { App, Component, VNode } from "vue"
import { createApp, defineComponent, h, KeepAlive, nextTick, onUnmounted, Suspense } from "vue"
import type { Router, RouteRecordRaw, RouteRecordSingleView } from "vue-router"
import { createMemoryHistory, createRouter, RouterView } from "vue-router"

import type { RouteNavigation } from "./route-navigation"
import { useRouteNavigation } from "./route-navigation"

let app: App | undefined
/** Navigation that the mounted `Order` got from `useRouteNavigation`. */
let navigation: RouteNavigation | undefined

const Order = defineComponent({
  setup() {
    navigation = useRouteNavigation()
    onUnmounted(() => {
      navigation = undefined
    })
    return () => h(RouterView)
  },
})
const Page = defineComponent({ render: () => null })

const Shop = defineComponent({ render: () => h(RouterView) })

/** Routes of an order with nested pages under a shop layout, which puts another route record before the order in `route.matched`. */
function createShopRoutes(
  order: RouteRecordSingleView["component"],
  shop: Component = Shop,
): RouteRecordRaw[] {
  return [
    {
      path: "/shop",
      component: shop,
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
        { path: "other", component: Page },
      ],
    },
  ]
}

const Root = defineComponent({ render: () => h(RouterView) })

async function mountRoutes(
  routes: RouteRecordRaw[],
  path: string,
  root: Component = Root,
): Promise<Router> {
  const router = createRouter({ history: createMemoryHistory(), routes })
  // Navigating before the app installs the router skips its initial navigation to the empty location of the memory history.
  await router.push(path)
  app = createApp(root).use(router)
  app.mount(document.createElement("div"))
  return router
}

/** Navigates to `path` and waits until the app renders it. */
async function navigate(router: Router, path: string) {
  await router.push(path)
  await nextTick()
}

function readNavigation() {
  return { prefix: navigation?.prefix.value, page: navigation?.page.value }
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

test("updates destructured refs when the route params change", async () => {
  const router = await mountRoutes(createShopRoutes(Order), "/shop/orders/123")
  const { prefix, page } = navigation!

  await navigate(router, "/shop/orders/456/details")
  expect({ prefix: prefix.value, page: page.value }).toEqual({
    prefix: "/shop/orders/456",
    page: "details",
  })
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

describe("leaving the page", () => {
  const KeepAliveView = defineComponent({
    render: () =>
      h(RouterView, null, {
        default: ({ Component }: { Component: VNode }) => h(KeepAlive, null, () => Component),
      }),
  })

  function createRoutes(other: Component): RouteRecordRaw[] {
    return [
      // At the top level, so that the wrapper of the root `RouterView` keeps `Order` mounted after navigating to `/other`.
      {
        path: "/orders/:id",
        component: Order,
        children: [
          { path: "details", component: Page },
          { path: "tracking", component: Page },
        ],
      },
      { path: "/other", component: other },
    ]
  }

  let consoleSpies: Mock<(...data: unknown[]) => void>[] = []

  beforeEach(() => {
    consoleSpies = [spyOn(console, "error"), spyOn(console, "warn")]
  })

  afterEach(() => {
    try {
      for (const spy of consoleSpies) {
        expect(spy).not.toHaveBeenCalled()
      }
    } finally {
      for (const spy of consoleSpies) {
        spy.mockRestore()
      }
    }
  })

  test("keeps the navigation while the page is kept alive", async () => {
    const router = await mountRoutes(createRoutes(Page), "/orders/123/details", KeepAliveView)
    await navigate(router, "/orders/123/tracking")
    const keptNavigation = navigation

    await navigate(router, "/other")
    expect(readNavigation()).toEqual({ prefix: "/orders/123", page: "tracking" })

    await navigate(router, "/orders/123/details")
    expect(navigation).toBe(keptNavigation)
    expect(readNavigation()).toEqual({ prefix: "/orders/123", page: "details" })
  })

  test("keeps the navigation while the page is kept alive in a layout", async () => {
    const router = await mountRoutes(
      createShopRoutes(Order, KeepAliveView),
      "/shop/orders/123/details",
    )
    await navigate(router, "/shop/orders/123/tracking")

    await navigate(router, "/shop/other")
    expect(readNavigation()).toEqual({ prefix: "/shop/orders/123", page: "tracking" })
  })

  test("keeps the navigation while the next page loads in Suspense", async () => {
    const SuspenseView = defineComponent({
      render: () =>
        h(RouterView, null, {
          default: ({ Component }: { Component: VNode }) => h(Suspense, null, () => Component),
        }),
    })
    const Loading = defineComponent({
      async setup() {
        await new Promise(() => {})
        return () => null
      },
    })
    const router = await mountRoutes(createRoutes(Loading), "/orders/123/details", SuspenseView)
    await navigate(router, "/orders/123/tracking")

    await navigate(router, "/other")
    expect(readNavigation()).toEqual({ prefix: "/orders/123", page: "tracking" })
  })
})

test("throws outside a route component", async () => {
  expect.assertions(1)
  const NavigatingRoot = defineComponent({
    setup() {
      expect(() => useRouteNavigation()).toThrow(
        "useRouteNavigation() must be used inside a route component.",
      )
      return () => h(RouterView)
    },
  })
  await mountRoutes(createShopRoutes(Page), "/shop/orders/123", NavigatingRoot)
})
