# vue-router-navigation

## 2.0.0

### Major Changes

- ff64cd8: Return readonly refs `prefix` and `page` from `useRouteNavigation()` instead of a reactive object, so that they stay reactive when destructured.

### Minor Changes

- 0d381ec: Publish the package as ESM only.
- b2179ae: Add the `vue-router-navigation/nuxt` module, which auto-imports `useRouteNavigation()` reading the route of the Nuxt page.
- 348936d: Support vue-router 5.

### Patch Changes

- 0d381ec: Export the `RouteNavigation` type, so that a module that returns the result of `useRouteNavigation` can emit its declarations.
- aa68d4f: Fix an error when leaving a page that calls `useRouteNavigation()` while the page stays mounted, such as in `KeepAlive` or while the next page loads in `Suspense`.

## 1.2.1

### Patch Changes

- f007823: Fix crash when called in a child of a route component.

## 1.2.0

### Minor Changes

- c4c4d60: Accept custom route object (for Nuxt).

### Patch Changes

- d4b7a6b: Fix JSDoc.

## 1.1.0

### Minor Changes

- 09cb60a: Return reactive object and update when route path changes.

### Patch Changes

- 00fb725: Fix return type to indicate that `page` always exists (even if undefined).

## 1.0.2

### Patch Changes

- 078a4a2: Fix incorrect prefix for / route.

## 1.0.1

### Patch Changes

- ef445d2: Fix package.json ESM export.
- d7e9723: Use proper composable name in error messages.

## 1.0.0

### Major Changes

- 789ca18: Initial release.
