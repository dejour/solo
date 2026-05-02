<template>
  <div class="app-container">
    <HanoiTower />
  </div>
</template>

<script setup>
import HanoiTower from './components/HanoiTower.vue'
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
