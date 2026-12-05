// Uses the modules of the consumer through their emitted declarations; each checked call stays on one line, where every version of TypeScript reports its error.

import { useOrderNavigation } from "../declarations/navigation.js"

const prefix: string = useOrderNavigation().prefix.value
const page: string | undefined = useOrderNavigation().page.value
void prefix
void page

// @ts-expect-error The page is undefined on the page of the route component itself.
const nestedPage: string = useOrderNavigation().page.value
void nestedPage
