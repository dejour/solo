<template>
  <div class="like-button-container">
    <button 
      class="like-button" 
      @click="toggleLike"
      :disabled="isAnimating"
      :class="{ 'is-liked': isLiked, 'is-animating': isAnimating }"
    >
      <div class="heart-wrapper">
        <svg 
          class="heart-icon" 
          viewBox="0 0 24 24" 
          :class="{ 'scale-animation': showScaleAnimation }"
        >
          <path 
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" 
          />
        </svg>
        <div class="particles-container" v-if="showParticles">
          <div 
            v-for="particle in particles" 
            :key="particle.id"
            class="particle"
            :style="{
              '--color': particle.color,
              '--x': particle.x + 'px',
              '--y': particle.y + 'px',
              '--size': particle.size + 'px',
              '--delay': particle.delay + 'ms',
              '--opacity-delay': particle.opacityDelay + 'ms'
            }"
          ></div>
        </div>
      </div>
      <span class="like-count" :class="{ 'count-change': countChanging }">{{ likeCount }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const props = defineProps({
  initialLiked: {
    type: Boolean,
    default: false
  },
  initialCount: {
    type: Number,
    default: 0
  }
})

const isLiked = ref(props.initialLiked)
const likeCount = ref(props.initialCount)
const isAnimating = ref(false)
const showScaleAnimation = ref(false)
const showParticles = ref(false)
const countChanging = ref(false)
const particles = ref([])

const generateParticles = () => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E9', '#F1948A', '#82E0AA',
    '#FF69B4', '#00CED1', '#FFD700', '#FF4500', '#9370DB'
  ]
  
  const newParticles = []
  const particleCount = 20
  
  for (let i = 0; i < particleCount; i++) {
    const angle = (360 / particleCount) * i + (Math.random() * 15 - 7.5)
    const angleRad = (angle * Math.PI) / 180
    const distance = 35 + Math.random() * 30
    const x = Math.cos(angleRad) * distance
    const y = Math.sin(angleRad) * distance
    const size = 5 + Math.random() * 6
    const color = colors[Math.floor(Math.random() * colors.length)]
    const delay = Math.random() * 30
    const opacityDelay = 100 + Math.random() * 100
    
    newParticles.push({
      id: i,
      x,
      y,
      size,
      color,
      delay,
      opacityDelay
    })
  }
  
  return newParticles
}

const toggleLike = async () => {
  if (isAnimating.value) return
  
  const wasLiked = isLiked.value
  
  if (!wasLiked) {
    isAnimating.value = true
    
    isLiked.value = true
    likeCount.value++
    
    await nextTick()
    showScaleAnimation.value = true
    countChanging.value = true
    
    particles.value = generateParticles()
    showParticles.value = true
    
    setTimeout(() => {
      showScaleAnimation.value = false
      countChanging.value = false
    }, 400)
    
    setTimeout(() => {
      showParticles.value = false
      isAnimating.value = false
    }, 800)
  } else {
    isLiked.value = false
    likeCount.value--
    countChanging.value = true
    
    setTimeout(() => {
      countChanging.value = false
    }, 300)
  }
}
</script>

<style scoped>
.like-button-container {
  display: inline-block;
}

.like-button {
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background-color 0.2s ease;
  position: relative;
}

.like-button:hover:not(:disabled) {
  background-color: rgba(249, 24, 128, 0.1);
}

.like-button:disabled {
  cursor: default;
}

.heart-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.heart-icon {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: #71767b;
  stroke-width: 1.5;
  transition: fill 0.2s ease, stroke 0.2s ease;
}

.is-liked .heart-icon {
  fill: #f91880;
  stroke: #f91880;
}

.scale-animation {
  animation: heartScale 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes heartScale {
  0% {
    transform: scale(1);
  }
  25% {
    transform: scale(0.8);
  }
  50% {
    transform: scale(1.15);
  }
  75% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.particles-container {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  pointer-events: none;
  overflow: visible;
}

.particle {
  position: absolute;
  width: var(--size);
  height: var(--size);
  background-color: var(--color);
  border-radius: 50%;
  top: 0;
  left: 0;
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  animation: particleBurst 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  animation-delay: var(--delay);
  box-shadow: 0 0 6px var(--color), 0 0 10px var(--color);
}

@keyframes particleBurst {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0);
  }
  10% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.2);
  }
  30% {
    opacity: 1;
    transform: 
      calc(-50% + var(--x) * 0.4)
      calc(-50% + var(--y) * 0.4)
      scale(1);
  }
  60% {
    opacity: 0.8;
    transform: 
      calc(-50% + var(--x) * 0.8)
      calc(-50% + var(--y) * 0.8)
      scale(0.7);
  }
  100% {
    opacity: 0;
    transform: 
      calc(-50% + var(--x))
      calc(-50% + var(--y))
      scale(0.3);
  }
}

.like-count {
  font-size: 15px;
  font-weight: 400;
  color: #71767b;
  transition: color 0.2s ease;
  user-select: none;
}

.is-liked .like-count {
  color: #f91880;
}

.count-change {
  animation: countPulse 0.3s ease;
}

@keyframes countPulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}
</style>
