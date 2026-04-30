<template>
  <div class="app">
    <RainAnimation />
  </div>
</template>

<script setup>
import RainAnimation from './components/RainAnimation.vue'
</script>

<style scoped>
.app {
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
}
</style>
