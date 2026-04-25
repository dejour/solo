<template>
  <div class="app-container">
    <h1 class="title">Unboxing Experience</h1>
    <UnboxingBox />
  </div>
</template>

<script setup>
import UnboxingBox from './components/UnboxingBox.vue'
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.title {
  font-size: 2.5rem;
  font-weight: 300;
  color: #4a4a4a;
  margin-bottom: 60px;
  letter-spacing: 2px;
  text-transform: uppercase;
}
</style>
