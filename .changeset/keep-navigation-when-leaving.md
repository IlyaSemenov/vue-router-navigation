---
"vue-router-navigation": patch
---

Fix an error when leaving a page that calls `useRouteNavigation()` while the page stays mounted, such as in `KeepAlive` or while the next page loads in `Suspense`.
