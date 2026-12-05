# Nuxt module

The Nuxt entry, `vue-router-navigation/nuxt`, is a Nuxt module that auto-imports `useRouteNavigation` from `vue-router-navigation/nuxt/runtime`, which reads the route that Nuxt provides to the page.
Users add the module to `nuxt.config.ts` and call the composable without importing it, as they call `useRoute` of Nuxt:

```ts
export default defineNuxtConfig({
  modules: ["vue-router-navigation/nuxt"],
})
```

```ts
const { prefix, page } = useRouteNavigation()
```

The alternatives:

- A plain entry that exports the composable, which users import:

  ```ts
  import { useRouteNavigation } from "vue-router-navigation/nuxt"
  ```

  It needs no module in the config, no `nuxt/kit` at build time, and no generated file, and the import shows where the composable comes from.
  But Nuxt apps call composables without importing them, and an import written by hand or offered by the editor can name `vue-router-navigation` instead, whose composable reads the route of vue-router and so changes a page that `keepalive` keeps for a route with other params.

- A composable in each app that passes the route of Nuxt to the composable of `vue-router-navigation`:

  ```ts
  // composables/router-navigation.ts
  import { useRoute } from "nuxt/app"
  import { useRouteNavigation as useRouteNavigationOfRoute } from "vue-router-navigation"

  export const useRouteNavigation = () => useRouteNavigationOfRoute(useRoute())
  ```

  The package then needs no Nuxt entry and no `nuxt` peer, but every app repeats the wrapper.
