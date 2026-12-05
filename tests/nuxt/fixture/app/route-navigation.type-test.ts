// Checks the types of the `useRouteNavigation` that the module auto-imports, also through an import from `#imports`.

import { useRouteNavigation as useImportedRouteNavigation } from "#imports"

const navigation = useRouteNavigation()
const prefix: string = navigation.prefix.value
const page: string | undefined = navigation.page.value
// @ts-expect-error The top page of the route component has no nested page.
const requiredPage: string = navigation.page.value
// @ts-expect-error The same through the import.
const requiredImportedPage: string = useImportedRouteNavigation().page.value

export { page, prefix, requiredImportedPage, requiredPage }
