// Checks the packed package as a consumer project installs it; the `test:package` script builds it first.

import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const root = join(import.meta.dir, "../..")

let packDir: string
let tarball: string

/**
 * Runs a command in `cwd` and returns its standard output, throwing with its output on failure.
 *
 * `timeout` limits a command that can hang, in milliseconds: `spawnSync` blocks the event loop, so the timeout of the calling test cannot stop it.
 */
function run(cmd: string[], cwd: string, timeout = 60_000): string {
  const result = Bun.spawnSync({ cmd, cwd, timeout })
  if (result.exitCode !== 0) {
    const outcome = result.exitedDueToTimeout ? "timed out" : "failed"
    throw new Error(`${cmd.join(" ")} ${outcome}:\n${result.stdout}${result.stderr}`)
  }
  return result.stdout.toString()
}

/** Sets up a project in `consumer` that installs the packed package, with `routerPackage` of this project linked as `vue-router`. */
async function setUpConsumer(consumer: string, routerPackage: string) {
  const target = join(consumer, "node_modules/vue-router-navigation")
  await mkdir(target, { recursive: true })
  run(["tar", "-xzf", tarball, "-C", target, "--strip-components=1"], consumer)
  // The consumer installs the peer dependencies of the package; links to the ones of this project resolve their own dependencies from here.
  for (const [peer, installed] of [
    ["vue", "vue"],
    ["vue-router", routerPackage],
  ] as const) {
    await symlink(
      join(root, "node_modules", installed),
      join(consumer, "node_modules", peer),
      "dir",
    )
  }
  await cp(join(import.meta.dir, "fixtures"), consumer, { recursive: true })
  await writeFile(join(consumer, "package.json"), JSON.stringify({ type: "module" }))
  await writeFile(
    join(consumer, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        target: "esnext",
        strict: true,
        // Without exactOptionalPropertyTypes: the declarations of vue-router do not compile with it.
        skipLibCheck: false,
        declaration: true,
        emitDeclarationOnly: true,
        // The consumer imports its modules by their file names, as Node.js requires.
        allowImportingTsExtensions: true,
        outDir: "declarations",
        // The DOM library declares `console` of the fixtures instead of the types of Node.js, which the declarations of the package must not need.
        lib: ["esnext", "dom"],
        types: [],
      },
      include: ["*.ts"],
      // The renderer of Vue that the consumer runs with needs the types of Node.js, which the declarations of the package must not need.
      exclude: ["main.ts"],
    }),
  )
  await writeFile(
    join(consumer, "tsconfig.declarations.json"),
    JSON.stringify({
      extends: "./tsconfig.json",
      compilerOptions: { noEmit: true, emitDeclarationOnly: false },
      include: ["declarations/**/*.d.ts", "declaration-consumer/*.ts"],
      // TypeScript excludes `outDir` by default.
      exclude: [],
    }),
  )
}

beforeAll(async () => {
  packDir = await mkdtemp(join(tmpdir(), "vue-router-navigation-pack-"))
  // The release publishes with npm; without `--ignore-scripts`, npm runs `prepare`, which installs Git hooks.
  const [{ filename }] = JSON.parse(
    run(["npm", "pack", "--json", "--ignore-scripts", "--pack-destination", packDir], root),
  ) as [{ filename: string }]
  tarball = join(packDir, filename)
}, 60_000)

afterAll(async () => {
  await rm(packDir, { recursive: true, force: true })
})

describe.each([
  ["5", "vue-router"],
  ["4", "vue-router-4"],
])("vue-router %s", (_, routerPackage) => {
  let consumer: string

  beforeAll(async () => {
    consumer = await mkdtemp(join(tmpdir(), "vue-router-navigation-consumer-"))
    await setUpConsumer(consumer, routerPackage)
  })

  afterAll(async () => {
    // Unset when creating its directory failed.
    if (consumer) {
      await rm(consumer, { recursive: true, force: true })
    }
  })

  test("declares the installed vue-router as a supported peer", async () => {
    const { peerDependencies } = (await Bun.file(
      join(consumer, "node_modules/vue-router-navigation/package.json"),
    ).json()) as { peerDependencies: Record<string, unknown> }
    const { version } = (await Bun.file(
      join(consumer, "node_modules/vue-router/package.json"),
    ).json()) as { version: string }
    const range = peerDependencies["vue-router"]
    // `Bun.semver.satisfies` accepts any version for a missing range.
    expect(typeof range === "string" && Bun.semver.satisfies(version, range)).toBe(true)
  })

  describe.each([
    ["pinned", [join(root, "node_modules/.bin/tsc")]],
    // The minimum version that consumers need, as the install section of the user documentation states.
    ["minimum", ["node", Bun.resolveSync("typescript-6/lib/tsc.js", import.meta.dir)]],
  ])("TypeScript %s", (_, tsc) => {
    test("emits declarations of the consumer and type-checks their use", async () => {
      // Declarations of another version must not pass for the ones of this version.
      await rm(join(consumer, "declarations"), { recursive: true, force: true })
      run([...tsc, "-p", "tsconfig.json"], consumer)
      run([...tsc, "-p", "tsconfig.declarations.json"], consumer)
    }, 60_000)
  })

  describe.each(["node", "bun"])("%s", runtime => {
    test("runs the consumer", () => {
      expect(JSON.parse(run([runtime, "main.ts"], consumer)) as unknown).toEqual({
        html: '<nav data-prefix="/orders/123" data-page="details"></nav>',
      })
    })
  })
})
