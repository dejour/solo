<template>
  <div class="heart-rain-container" @click="handleClick" @touchstart="handleTouch">
    <slot></slot>
    <div 
      v-for="heart in hearts" 
      :key="heart.id" 
      class="heart"
      :style="getHeartStyle(heart)"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'

const hearts = ref([])
let heartId = 0
const MAX_HEARTS = 80

const heartColors = [
  '#ff6b6b', '#ff8e8e', '#ffb4b4', '#ffd1d1',
  '#ff4757', '#ff6348', '#ff6b81', '#ee5a6f',
  '#fd79a8', '#e84393', '#f8a5c2', '#f78fb3'
]

function generateHeart(x, y) {
  const id = heartId++
  const size = Math.random() * 20 + 20
  const color = heartColors[Math.floor(Math.random() * heartColors.length)]
  const angle = (Math.random() - 0.5) * 40
  const duration = Math.random() * 800 + 1800
  const swayAmplitude = Math.random() * 60 + 20
  const floatDistance = Math.random() * 200 + 400
  const swayDirection = Math.random() > 0.5 ? 1 : -1
  
  return {
    id,
    x: x - size / 2,
    y: y - size / 2,
    size,
    color,
    angle,
    duration,
    swayAmplitude,
    floatDistance,
    swayDirection
  }
}

function handleClick(event) {
  spawnHearts(event.clientX, event.clientY)
}

function handleTouch(event) {
  const touch = event.touches[0]
  if (touch) {
    spawnHearts(touch.clientX, touch.clientY)
  }
}

function spawnHearts(x, y) {
  const count = Math.floor(Math.random() * 3) + 2
  
  for (let i = 0; i < count; i++) {
    if (hearts.value.length >= MAX_HEARTS) {
      hearts.value.shift()
    }
    
    const offsetX = (Math.random() - 0.5) * 40
    const offsetY = (Math.random() - 0.5) * 40
    
    const heart = generateHeart(x + offsetX, y + offsetY)
    hearts.value.push(heart)
    
    setTimeout(() => {
      const index = hearts.value.findIndex(h => h.id === heart.id)
      if (index !== -1) {
        hearts.value.splice(index, 1)
      }
    }, heart.duration + 500)
  }
}

function getHeartStyle(heart) {
  return {
    left: `${heart.x}px`,
    top: `${heart.y}px`,
    width: `${heart.size}px`,
    height: `${heart.size}px`,
    color: heart.color,
    '--sway': `${heart.swayAmplitude}px`,
    '--float': `${heart.floatDistance}px`,
    '--dir': heart.swayDirection,
    '--angle': `${heart.angle}deg`,
    animationDuration: `${heart.duration}ms`
  }
}

onUnmounted(() => {
  hearts.value = []
})
</script>

<style scoped>
.heart-rain-container {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.heart {
  position: fixed;
  pointer-events: none;
  will-change: transform, opacity;
  z-index: 9999;
  animation-name: heart-float;
  animation-timing-function: cubic-bezier(0.1, 0.8, 0.2, 1);
  animation-iteration-count: 1;
  animation-fill-mode: forwards;
  transform: translate(0, 0) scale(1) rotate(var(--angle));
  opacity: 1;
}

.heart svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 2px 4px rgba(255, 107, 107, 0.3));
}

@keyframes heart-float {
  0% {
    transform: translate(0, 0) scale(1) rotate(var(--angle));
    opacity: 1;
  }
  5% {
    transform: 
      translate(
        calc(var(--sway) * var(--dir) * -0.1), 
        calc(-20px)
      ) 
      scale(1.15) 
      rotate(calc(var(--angle) * 0.5));
    opacity: 1;
  }
  25% {
    transform: 
      translate(
        calc(var(--sway) * var(--dir) * 0.8), 
        calc(-1 * var(--float) * 0.25)
      ) 
      scale(1.05) 
      rotate(calc(var(--angle) * 0.3));
    opacity: 1;
  }
  50% {
    transform: 
      translate(
        calc(var(--sway) * var(--dir) * -0.6), 
        calc(-1 * var(--float) * 0.5)
      ) 
      scale(0.9) 
      rotate(calc(var(--angle) * 0.15));
    opacity: 0.95;
  }
  75% {
    transform: 
      translate(
        calc(var(--sway) * var(--dir) * 0.4), 
        calc(-1 * var(--float) * 0.75)
      ) 
      scale(0.6) 
      rotate(0deg);
    opacity: 0.7;
  }
  100% {
    transform: 
      translate(
        calc(var(--sway) * var(--dir) * -0.2), 
        calc(-1 * var(--float))
      ) 
      scale(0.15) 
      rotate(0deg);
    opacity: 0;
  }
}
</style>
