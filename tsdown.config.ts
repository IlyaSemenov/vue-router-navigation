import { defineConfig } from "tsdown"

export default defineConfig({
  entry: {
    index: "src/index.ts",
    nuxt: "src/nuxt/module.ts",
    // The Nuxt module resolves the runtime by package path, so it is a public entry.
    "nuxt/runtime": "src/nuxt/runtime.ts",
  },
  format: "esm",
  dts: true,
  exports: true,
  publint: true,
  attw: {
    profile: "esm-only",
  },
})
