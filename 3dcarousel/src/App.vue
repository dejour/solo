<template>
  <div class="app-container">
    <Carousel3D />
  </div>
</template>

<script setup>
import Carousel3D from './components/Carousel3D.vue'
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}
</style>
