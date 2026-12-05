<script setup lang="ts">
if (import.meta.client) {
  // Stays pending until the test calls `loadAdmin`, so that the test checks the page being left while this one loads.
  await new Promise(resolve => ((window as any).loadAdmin = resolve))
}
</script>

<template>
  <p id="admin-page">admin</p>
</template>
