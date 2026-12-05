import { expectTypeOf } from "bun:test"

import { useRoute } from "vue-router"

import { useRouteNavigation } from "./route-navigation"

const { prefix, page } = useRouteNavigation()
expectTypeOf(prefix.value).toEqualTypeOf<string>()
expectTypeOf(page.value).toEqualTypeOf<string | undefined>()
// @ts-expect-error The prefix ref is readonly.
prefix.value = "/orders/123"

useRouteNavigation(useRoute())
