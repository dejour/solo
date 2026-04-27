<template>
  <div ref="containerRef" class="hourglass-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import HourglassEngine from '../utils/HourglassEngine.js'

const containerRef = ref(null)
let engine = null

const start = () => {
  if (engine) {
    engine.start()
  }
}

const pause = () => {
  if (engine) {
    engine.pause()
  }
}

const flip = () => {
  if (engine) {
    engine.flip()
  }
}

const reset = () => {
  if (engine) {
    engine.reset()
  }
}

const onWindowResize = () => {
  if (engine) {
    engine.resize()
  }
}

onMounted(() => {
  if (containerRef.value) {
    engine = new HourglassEngine(containerRef.value)
    window.addEventListener('resize', onWindowResize)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
  if (engine) {
    engine.dispose()
    engine = null
  }
})

defineExpose({
  start,
  pause,
  flip,
  reset
})
</script>

<style scoped>
.hourglass-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
