import { expectTypeOf } from "bun:test"

import { useRoute } from "vue-router"

import { useRouteNavigation } from "./route-navigation"

const navigation = useRouteNavigation()
expectTypeOf(navigation.prefix).toEqualTypeOf<string>()
expectTypeOf(navigation.page).toEqualTypeOf<string | undefined>()

useRouteNavigation(useRoute())
