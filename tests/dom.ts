// Registers a DOM before the tests load Vue, whose renderer reads `document` when its module loads.

import { GlobalRegistrator } from "@happy-dom/global-registrator"

GlobalRegistrator.register()
