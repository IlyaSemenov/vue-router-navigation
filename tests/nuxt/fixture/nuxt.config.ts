export default defineNuxtConfig({
  modules: ["vue-router-navigation/nuxt"],
  // The test navigates under page transitions around the `Suspense` of `NuxtPage`.
  app: { pageTransition: { name: "page", mode: "out-in" } },
  devtools: { enabled: false },
  compatibilityDate: "2026-12-01",
})
