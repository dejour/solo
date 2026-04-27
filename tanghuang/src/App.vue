<template>
  <div class="app-container">
    <canvas ref="canvas" @mousedown="onMouseDown" @mousemove="onMouseMove" @mouseup="onMouseUp" @mouseleave="onMouseUp"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ClothSimulation } from './ClothSimulation.js'

const canvas = ref(null)
let simulation = null
let animationId = null
let mouseDown = false
let lastMousePos = null

const onMouseDown = (e) => {
  mouseDown = true
  const rect = canvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  lastMousePos = { x, y }
  simulation?.startDragging(x, y)
}

const onMouseMove = (e) => {
  const rect = canvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  if (mouseDown) {
    simulation?.drag(x, y)
  } else {
    // 检测快速划过
    if (lastMousePos) {
      const dx = x - lastMousePos.x
      const dy = y - lastMousePos.y
      const speed = Math.sqrt(dx * dx + dy * dy)
      if (speed > 10) { // 快速移动阈值
        simulation?.tearAlongLine(lastMousePos.x, lastMousePos.y, x, y, speed)
      }
    }
  }
  
  lastMousePos = { x, y }
}

const onMouseUp = () => {
  mouseDown = false
  simulation?.stopDragging()
}

onMounted(() => {
  if (canvas.value) {
    simulation = new ClothSimulation(canvas.value)
    simulation.init()
    animate()
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  simulation?.dispose()
})

const animate = () => {
  simulation?.update()
  simulation?.render()
  animationId = requestAnimationFrame(animate)
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

canvas {
  border: 2px solid #4a5568;
  border-radius: 8px;
}
</style>
