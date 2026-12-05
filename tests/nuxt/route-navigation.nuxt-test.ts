// Builds the Nuxt fixture with the module of the built package, checks the auto-imported `useRouteNavigation` in a browser, and type-checks the fixture and an app that extends it as a layer.
// Run it from its directory, as the `test:nuxt` script does: the DOM that the root `bunfig.toml` registers blocks the requests of `@nuxt/test-utils` to the Nuxt server as cross-origin.

import { afterAll, describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { cp, readFile, rm } from "node:fs/promises"
import { join, resolve } from "node:path"

import { createPage, setup, url } from "@nuxt/test-utils/e2e"
import type { Page } from "playwright-core"

const root = resolve(import.meta.dir, "../..")
const fixture = join(import.meta.dir, "fixture")
const layerApp = join(import.meta.dir, "layer-app")

afterAll(async () => {
  await rm(join(fixture, "node_modules"), { recursive: true, force: true })
  await rm(join(layerApp, ".nuxt"), { recursive: true, force: true })
  await rm(join(layerApp, "node_modules"), { recursive: true, force: true })
})

// Copying the published files into the fixture's `node_modules` installs the package there, as an app installs it:
// Nuxt resolves the module by name through `exports`, and builds the runtime as code of an installed package.
// The fixture's own `package.json` keeps the name from resolving to the repository itself.
const installed = join(fixture, "node_modules/vue-router-navigation")
await rm(installed, { recursive: true, force: true })
await cp(join(root, "package.json"), join(installed, "package.json"))
await cp(join(root, "dist"), join(installed, "dist"), { recursive: true })

await setup({
  rootDir: fixture,
  buildDir: join(fixture, ".nuxt"),
  runner: "bun",
  browser: true,
  setupTimeout: 180_000,
})

/** Opens `path` in a new browser page and collects the errors and warnings that the page reports. */
async function openPage(path: string): Promise<{ page: Page; reports: string[] }> {
  const page = await createPage()
  const reports: string[] = []
  page.on("pageerror", error => reports.push(error.message))
  page.on("console", message => {
    if (message.type() === "error" || message.type() === "warning") {
      reports.push(message.text())
    }
  })
  await page.goto(url(path), { waitUntil: "hydration" })
  return { page, reports }
}

/** Clicks the link `selector` and waits until the page shows `shown`. */
async function navigate(page: Page, selector: string, shown: string) {
  await page.click(selector)
  await page.locator(shown).waitFor()
}

function readNavigation(page: Page) {
  return page.locator("#navigation").textContent()
}

test("loads the runtime of the installed package", async () => {
  const generated = await readFile(join(fixture, ".nuxt/vue-router-navigation.ts"), "utf8")
  expect(generated).toContain(JSON.stringify(join(installed, "dist/nuxt/runtime.mjs")))
})

test("follows navigation between the nested pages", async () => {
  const { page, reports } = await openPage("/app/projects/AL")
  expect(await readNavigation(page)).toBe("/app/projects/AL|")

  await navigate(page, "#settings", "#child:text('settings')")
  expect(await readNavigation(page)).toBe("/app/projects/AL|settings")

  await navigate(page, "#board", "#child:text('board')")
  expect(await readNavigation(page)).toBe("/app/projects/AL|")
  expect(reports).toEqual([])
})

test("keeps the navigation while an unrelated page loads", async () => {
  const { page, reports } = await openPage("/app/projects/AL/settings")

  await page.click("#admin")
  await page.waitForFunction(() => "loadAdmin" in window)
  expect(await page.locator("#navigation").isVisible()).toBe(true)
  expect(await readNavigation(page)).toBe("/app/projects/AL|settings")

  await page.evaluate(() => (window as any).loadAdmin())
  await page.locator("#admin-page").waitFor()
  expect(reports).toEqual([])
})

test("keeps the navigation of a kept-alive page left for another project", async () => {
  const { page, reports } = await openPage("/app/kept/AL/settings")

  await navigate(page, "#other-project", "#navigation:text('/app/kept/BE')")
  const navigations = await page.evaluate(() =>
    Object.fromEntries(
      Object.entries((window as any).navigations).map(([key, { prefix, page }]: [string, any]) => [
        key,
        { prefix: prefix.value, page: page.value },
      ]),
    ),
  )
  expect(navigations).toEqual({
    "/app/kept/AL": { prefix: "/app/kept/AL", page: "settings" },
    "/app/kept/BE": { prefix: "/app/kept/BE", page: undefined },
  })
  expect(reports).toEqual([])
})

describe("types", () => {
  /** Runs `bun run` with `args` and returns its exit status with its output, which shows in the diff of a failed assertion. */
  function run(args: string[]) {
    const result = spawnSync(process.execPath, ["run", ...args], { cwd: root, encoding: "utf8" })
    return {
      status: result.status,
      output: `${result.error ?? ""}${result.stdout}${result.stderr}`,
    }
  }

  /** Type-checks the app of the Nuxt build directory `buildDir`. */
  function typecheck(buildDir: string) {
    return run(["tsc", "-p", join(buildDir, "tsconfig.app.json"), "--noEmit"])
  }

  const succeeded = { status: 0, output: expect.any(String) }

  test("types the auto-imported composable", () => {
    expect(typecheck(join(fixture, ".nuxt"))).toEqual(succeeded)
  })

  test("types the composable in an app extending a layer that installs the module", () => {
    // The app checks the type test of the fixture, its layer, while its own `package.json` keeps it from resolving this package by name.
    expect(run(["nuxt", "prepare", layerApp])).toEqual(succeeded)
    expect(typecheck(join(layerApp, ".nuxt"))).toEqual(succeeded)
  })
})
