import { createRequire } from "node:module"

import { addImports, addTemplate, defineNuxtModule } from "nuxt/kit"
import type { NuxtModule } from "nuxt/schema"

/**
 * Nuxt module that auto-imports `useRouteNavigation`, which reads the route of the Nuxt page that calls it.
 */
// The explicit type keeps declarations referring to the `nuxt` peer instead of inlining `@nuxt/schema`.
const module: NuxtModule = defineNuxtModule({
  meta: {
    name: "vue-router-navigation",
  },

  setup() {
    // A module generated in the build directory re-exports the runtime by its resolved path.
    // An app extending a layer that installs the module may not resolve this package by name, and an auto-import from the resolved path itself loses its types in `#imports`.
    // `require.resolve` also runs on the older Node.js versions that Nuxt 3 supports, which lack a synchronous `import.meta.resolve`.
    const runtimePath = createRequire(import.meta.url).resolve("vue-router-navigation/nuxt/runtime")
    const template = addTemplate({
      filename: "vue-router-navigation.ts",
      write: true,
      getContents: () => `export { useRouteNavigation } from ${JSON.stringify(runtimePath)}\n`,
    })
    // Auto-imported, as Nuxt apps call composables without importing them.
    addImports({ name: "useRouteNavigation", from: template.dst })
  },
})

export default module
