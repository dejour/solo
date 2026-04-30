<template>
  <div class="rain-container">
    <div 
      v-for="drop in rainDrops" 
      :key="drop.id"
      class="rain-drop"
      :style="{
        '--x': drop.x + '%',
        '--size': drop.size + 'px',
        '--speed': drop.speed + 's',
        '--delay': drop.delay + 's',
        '--opacity': drop.opacity
      }"
    ></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const generateRainDrops = () => {
  const drops = []
  const totalDrops = 120
  
  for (let i = 0; i < totalDrops; i++) {
    const layer = Math.floor(Math.random() * 3)
    let size, speed, opacity
    
    if (layer === 0) {
      size = 3 + Math.random() * 2
      speed = 2.5 + Math.random() * 1
      opacity = 0.25 + Math.random() * 0.15
    } else if (layer === 1) {
      size = 5 + Math.random() * 2
      speed = 3.5 + Math.random() * 1
      opacity = 0.4 + Math.random() * 0.2
    } else {
      size = 7 + Math.random() * 3
      speed = 4.5 + Math.random() * 1.5
      opacity = 0.55 + Math.random() * 0.25
    }
    
    drops.push({
      id: i,
      x: Math.random() * 100,
      size: size,
      speed: speed,
      delay: Math.random() * 8,
      opacity: opacity
    })
  }
  
  return drops
}

const rainDrops = ref(generateRainDrops())
</script>

<style scoped>
.rain-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.rain-drop {
  position: absolute;
  top: -20px;
  left: var(--x);
  width: var(--size);
  height: calc(var(--size) * 2);
  opacity: var(--opacity);
  animation: fall var(--speed) linear infinite;
  animation-delay: var(--delay);
}

.rain-drop::before {
  content: '';
  display: block;
  width: 100%;
  height: 100%;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 20'%3E%3Cdefs%3E%3CradialGradient id='g' cx='50%25' cy='30%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23a8d8ea;stop-opacity:0.8'/%3E%3Cstop offset='100%25' style='stop-color:%235dade2;stop-opacity:0.4'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath d='M5 0 C5 0,10 8,10 12 C10 16.4,7.8 20,5 20 C2.2 20,0 16.4,0 12 C0 8,5 0,5 0' fill='url(%23g)'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

@keyframes fall {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(calc(100vh + 20px));
  }
}
</style>
