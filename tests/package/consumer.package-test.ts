// Checks the packed package as a consumer project installs it; the `test:package` script builds it first.

import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const root = join(import.meta.dir, "../..")

let consumer: string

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

beforeAll(async () => {
  consumer = await mkdtemp(join(tmpdir(), "vue-router-navigation-consumer-"))
  // The release publishes with npm; without `--ignore-scripts`, npm runs `prepare`, which installs Git hooks.
  const [{ filename }] = JSON.parse(
    run(["npm", "pack", "--json", "--ignore-scripts", "--pack-destination", consumer], root),
  ) as [{ filename: string }]
  const target = join(consumer, "node_modules/vue-router-navigation")
  await mkdir(target, { recursive: true })
  run(["tar", "-xzf", join(consumer, filename), "-C", target, "--strip-components=1"], consumer)
  // The consumer installs the peer dependencies of the package; links to the ones of this project resolve their own dependencies from here.
  for (const peer of ["vue", "vue-router"]) {
    await symlink(join(root, "node_modules", peer), join(consumer, "node_modules", peer), "dir")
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
}, 60_000)

afterAll(async () => {
  await rm(consumer, { recursive: true, force: true })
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
