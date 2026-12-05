<script setup lang="ts">
const navigation = useRouteNavigation()
const { prefix, page } = navigation

if (import.meta.client) {
  // Lets the test read the navigation of a page that `KeepAlive` keeps off the screen, while the page is mounted.
  const navigations = ((window as any).navigations ??= {})
  const key = prefix.value
  navigations[key] = navigation
  onUnmounted(() => {
    if (navigations[key] === navigation) {
      delete navigations[key]
    }
  })
}
</script>

<template>
  <p id="navigation">{{ prefix }}|{{ page }}</p>
  <NuxtLink id="board" :to="prefix">Board</NuxtLink>
  <NuxtLink id="settings" :to="`${prefix}/settings`">Settings</NuxtLink>
  <NuxtLink id="other-project" :to="prefix.replace(/[^/]+$/, 'BE')">Other project</NuxtLink>
  <NuxtLink id="admin" to="/app/admin">Admin</NuxtLink>
</template>
