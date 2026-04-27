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
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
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
  const swayPhase = Math.random() * Math.PI * 2
  
  return {
    id,
    startX: x - size / 2,
    startY: y - size / 2,
    size,
    color,
    angle,
    duration,
    swayAmplitude,
    floatDistance,
    swayPhase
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
  const swaySin = Math.sin(heart.swayPhase)
  const swayCos = Math.cos(heart.swayPhase)
  
  return {
    left: heart.startX + 'px',
    top: heart.startY + 'px',
    width: heart.size + 'px',
    height: heart.size + 'px',
    color: heart.color,
    '--sway': heart.swayAmplitude + 'px',
    '--float': heart.floatDistance + 'px',
    '--angle': heart.angle + 'deg',
    '--sway-sin': swaySin,
    '--sway-cos': swayCos,
    '--animation-duration': heart.duration + 'ms'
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
  animation: heart-float var(--animation-duration) cubic-bezier(0.25, 0.5, 0.5, 1) forwards;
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
  10% {
    transform: 
      translate(
        calc(var(--sway) * var(--sway-sin) * 0.3), 
        -40px
      ) 
      scale(1.08) 
      rotate(calc(var(--angle) * 0.85));
    opacity: 1;
  }
  25% {
    transform: 
      translate(
        calc(var(--sway) * var(--sway-sin) * 0.7 + var(--sway) * var(--sway-cos) * 0.3), 
        calc(-1 * var(--float) * 0.28)
      ) 
      scale(1.03) 
      rotate(calc(var(--angle) * 0.6));
    opacity: 1;
  }
  45% {
    transform: 
      translate(
        calc(var(--sway) * var(--sway-sin) * 0.4 + var(--sway) * var(--sway-cos) * -0.5), 
        calc(-1 * var(--float) * 0.52)
      ) 
      scale(0.92) 
      rotate(calc(var(--angle) * 0.35));
    opacity: 1;
  }
  65% {
    transform: 
      translate(
        calc(var(--sway) * var(--sway-sin) * 0.2 + var(--sway) * var(--sway-cos) * 0.4), 
        calc(-1 * var(--float) * 0.72)
      ) 
      scale(0.72) 
      rotate(calc(var(--angle) * 0.15));
    opacity: 0.9;
  }
  85% {
    transform: 
      translate(
        calc(var(--sway) * var(--sway-sin) * 0.1 + var(--sway) * var(--sway-cos) * -0.2), 
        calc(-1 * var(--float) * 0.9)
      ) 
      scale(0.45) 
      rotate(calc(var(--angle) * 0.05));
    opacity: 0.5;
  }
  100% {
    transform: 
      translate(
        calc(var(--sway) * var(--sway-sin) * 0.05), 
        calc(-1 * var(--float))
      ) 
      scale(0.2) 
      rotate(0deg);
    opacity: 0;
  }
}
</style>
