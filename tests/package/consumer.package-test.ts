// Checks the packed package as a consumer project installs it; the `test:package` script builds it first.

import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { join } from "node:path"

import { type Consumer, createConsumer } from "npm-consumer"

const fixtures = join(import.meta.dirname, "fixtures")

// The declarations of vue-router do not compile with `exactOptionalPropertyTypes`, and the ones of the server renderer need the types of Node.js.
const ignoreDependencyErrors = ["vue-router", "@vue/server-renderer"]

async function expectNavigation(consumer: Consumer, runtime: string) {
  const { stdout } = await consumer.run(runtime, ["main.ts"])
  expect(JSON.parse(stdout) as unknown).toEqual({
    html: '<nav data-prefix="/orders/123" data-page="details"></nav>',
  })
}

describe("with the current versions", () => {
  let consumer: Consumer

  beforeAll(async () => {
    consumer = await createConsumer({ fixtures })
  }, 60_000)

  afterAll(() => consumer?.dispose())

  test(
    "emits declarations of the consumer and type-checks their use",
    () => consumer.checkDeclarations({ ignoreDependencyErrors }),
    60_000,
  )

  test.each(["node", "bun"])(
    "runs the consumer on %s",
    runtime => expectNavigation(consumer, runtime),
    60_000,
  )
})

test("type-checks and runs the consumer with the minimum TypeScript and the oldest major of vue-router", async () => {
  await using consumer = await createConsumer({
    fixtures,
    dependencies: { "vue-router": "vue-router-4" },
  })
  await consumer.checkTypes({ compiler: "typescript-6", ignoreDependencyErrors })
  await expectNavigation(consumer, "node")
}, 60_000)
