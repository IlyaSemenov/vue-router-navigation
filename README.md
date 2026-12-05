# vue-router-navigation

`vue-router` helper for generating navigation links when using deeply nested paths.

## Install

```sh
npm install vue-router-navigation
```

The package is published as ESM only.

The type definitions require TypeScript 6.0 or newer.

## Use

Given a set of nested `vue-router` pages, such as:

- `/orders/123` — main order page
- `/orders/123/details/address` — order address details
- `/orders/123/details/billing` — order billing details
- `/orders/123/tracking` — order tracking

Generate navigation links for Order, Details and Tracking in `pages/orders/[order_id].vue`:

```vue
<script setup lang="ts">
import { useRouteNavigation } from "vue-router-navigation"

const { prefix } = useRouteNavigation()
</script>

<template>
  <div>
    <router-link :to="prefix">Order</router-link>
    <router-link :to="`${prefix}/details`">Details</router-link>
    <router-link :to="`${prefix}/tracking`">Tracking</router-link>
  </div>
  <router-view />
</template>
```

Generate navigation links for Address and Billing in `pages/orders/[order_id]/details.vue`:

```vue
<script setup lang="ts">
import { useRouteNavigation } from "vue-router-navigation"

const { prefix } = useRouteNavigation()
</script>

<template>
  <div>
    <router-link :to="`${prefix}/address`">Address</router-link>
    <router-link :to="`${prefix}/billing`">Billing</router-link>
  </div>
  <router-view />
</template>
```

### Active page

Sometimes vue-router auto-injected CSS classes are not enough. You can explicitly check the active page with:

```vue
<script setup lang="ts">
import { useRouteNavigation } from "vue-router-navigation"

const { prefix, page } = useRouteNavigation()
</script>

<template>
  <ul>
    <li :class="{ active: !page }">
      <router-link :to="prefix">Order</router-link>
    </li>
    <li :class="{ active: page === 'details' }">
      <router-link :to="`${prefix}/details`">Details</router-link>
    </li>
    <li :class="{ active: page === 'tracking' }">
      <router-link :to="`${prefix}/tracking`">Tracking</router-link>
    </li>
  </ul>
  <router-view />
</template>
```

## Nuxt

Add the module to `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ["vue-router-navigation/nuxt"],
})
```

Then call `useRouteNavigation()` in pages and their components without importing it.

_Do not import `useRouteNavigation` from `vue-router-navigation` in a Nuxt app: that version does not read the route that Nuxt provides to each page, and returns wrong values in Nuxt._
