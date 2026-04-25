<template>
  <div class="clock-container">
    <Clock />
  </div>
</template>

<script setup>
import Clock from './components/Clock.vue'
</script>

<style scoped>
.clock-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>