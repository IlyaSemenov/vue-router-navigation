// Renders a route component that uses the composable, with vue-router in memory and the server renderer of Vue instead of a browser.

import { createSSRApp, defineComponent, h } from "vue"
import { renderToString } from "vue/server-renderer"
import { createMemoryHistory, createRouter, RouterView } from "vue-router"

import { useOrderNavigation } from "./navigation.ts"

const Order = defineComponent({
  setup() {
    const navigation = useOrderNavigation()
    return () => h("nav", { "data-prefix": navigation.prefix, "data-page": navigation.page })
  },
})

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    {
      path: "/orders/:id",
      component: Order,
      children: [{ path: "details", component: { render: () => null } }],
    },
  ],
})
const app = createSSRApp({ render: () => h(RouterView) })
app.use(router)
await router.push("/orders/123/details")
await router.isReady()

console.log(JSON.stringify({ html: await renderToString(app) }))
