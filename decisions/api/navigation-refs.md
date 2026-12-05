# Navigation refs

`useRouteNavigation` returns a plain object of readonly refs, `prefix` and `page`, so that users can destructure it and use the refs in templates as they are:

```vue
<script setup lang="ts">
const { prefix, page } = useRouteNavigation()
</script>

<template>
  <router-link :to="`${prefix}/details`" :class="{ active: page === 'details' }"
    >Details</router-link
  >
</template>
```

The alternative is a reactive object, as `useRoute` of vue-router returns:

```ts
const navigation = useRouteNavigation()
const detailsPath = computed(() => `${navigation.prefix}/details`)
```

Its properties need no `.value` in scripts, and a template reads them through the object.
But destructuring it takes the current values, which stop following the route, and nothing warns about that: neither the types nor Vue.
