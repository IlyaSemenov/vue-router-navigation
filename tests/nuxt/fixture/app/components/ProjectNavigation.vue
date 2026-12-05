<script setup lang="ts">
const navigation = useRouteNavigation()

if (import.meta.client) {
  // Lets the test read the navigation of a page that `KeepAlive` keeps off the screen, while the page is mounted.
  const navigations = ((window as any).navigations ??= {})
  const key = navigation.prefix
  navigations[key] = navigation
  onUnmounted(() => {
    if (navigations[key] === navigation) {
      delete navigations[key]
    }
  })
}
</script>

<template>
  <p id="navigation">{{ navigation.prefix }}|{{ navigation.page }}</p>
  <NuxtLink id="board" :to="navigation.prefix">Board</NuxtLink>
  <NuxtLink id="settings" :to="`${navigation.prefix}/settings`">Settings</NuxtLink>
  <NuxtLink id="other-project" :to="navigation.prefix.replace(/[^/]+$/, 'BE')"
    >Other project</NuxtLink
  >
  <NuxtLink id="admin" to="/app/admin">Admin</NuxtLink>
</template>
