<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

interface WheelPickerProps {
  modelValue: number
  options: number[]
  visibleCount?: number
}

const props = withDefaults(defineProps<WheelPickerProps>(), {
  visibleCount: 7
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const scrollTop = ref(0)
const itemHeight = 44

const isDragging = ref(false)
const lastTouchY = ref(0)
const lastTime = ref(0)
const velocity = ref(0)
const animationFrameId = ref<number | null>(null)

const halfVisible = computed(() => Math.floor(props.visibleCount / 2))

const paddedOptions = computed(() => {
  const padding: (number | null)[] = []
  for (let i = 0; i < halfVisible.value + 3; i++) {
    padding.push(null)
  }
  return [...padding, ...props.options, ...padding]
})

const maxScroll = computed(() => {
  return (props.options.length - 1) * itemHeight
})

const clampScroll = (value: number) => {
  return Math.max(0, Math.min(value, maxScroll.value))
}

const scrollToIndex = (index: number, animate = true) => {
  const targetScroll = index * itemHeight
  if (animate) {
    animateToScroll(targetScroll)
  } else {
    scrollTop.value = clampScroll(targetScroll)
  }
}

const animateToScroll = (targetScroll: number) => {
  const startScroll = scrollTop.value
  const distance = targetScroll - startScroll
  const duration = 300
  const startTime = performance.now()

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    const easeProgress = 1 - Math.pow(1 - progress, 3)
    scrollTop.value = clampScroll(startScroll + distance * easeProgress)
    
    if (progress < 1) {
      animationFrameId.value = requestAnimationFrame(animate)
    } else {
      const snappedIndex = Math.round(scrollTop.value / itemHeight)
      const value = props.options[snappedIndex]
      if (value !== undefined) {
        emit('update:modelValue', value)
      }
    }
  }
  
  animationFrameId.value = requestAnimationFrame(animate)
}

const getItemStyle = (index: number) => {
  const scrollIndex = scrollTop.value / itemHeight
  const itemOffset = index - (halfVisible.value + 3)
  const offset = itemOffset - scrollIndex
  const absOffset = Math.abs(offset)
  
  if (absOffset > halfVisible.value + 2.5) {
    return {
      transform: 'translateY(0px) scale(0.5)',
      opacity: 0,
      zIndex: 0
    }
  }
  
  if (absOffset < 0.01) {
    return {
      transform: 'translateY(0px) scale(1)',
      opacity: 1,
      zIndex: 1000
    }
  }
  
  const normalizedOffset = absOffset / halfVisible.value
  
  const maxAngle = 80
  const angle = offset * (maxAngle / halfVisible.value)
  const angleRad = (angle * Math.PI) / 180
  
  const radius = 180
  const y = radius * Math.sin(angleRad)
  const z = radius * Math.cos(angleRad) - radius
  
  const scale = Math.max(0.6, 1 - normalizedOffset * 0.32)
  
  let opacity = 1
  if (normalizedOffset > 0.45) {
    opacity = 1 - (normalizedOffset - 0.45) / 0.55
  }
  opacity = Math.max(0, opacity)
  
  const zIndex = Math.floor(1000 - absOffset * 100)
  
  return {
    transform: `translateY(${y}px) rotateX(${-angle}deg) translateZ(${z}px) scale(${scale})`,
    opacity,
    zIndex
  }
}

const onTouchStart = (e: TouchEvent | MouseEvent) => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }
  
  isDragging.value = true
  lastTouchY.value = 'touches' in e ? e.touches[0].clientY : e.clientY
  lastTime.value = performance.now()
  velocity.value = 0
}

const onTouchMove = (e: TouchEvent | MouseEvent) => {
  if (!isDragging.value) return
  
  e.preventDefault()
  const currentY = 'touches' in e ? e.touches[0].clientY : e.clientY
  const currentTime = performance.now()
  
  const deltaY = lastTouchY.value - currentY
  const deltaTime = currentTime - lastTime.value
  
  scrollTop.value = clampScroll(scrollTop.value + deltaY)
  
  if (deltaTime > 0) {
    velocity.value = deltaY / deltaTime
  }
  
  lastTouchY.value = currentY
  lastTime.value = currentTime
}

const onTouchEnd = () => {
  if (!isDragging.value) return
  
  isDragging.value = false
  
  if (Math.abs(velocity.value) > 0.5) {
    applyInertia()
  } else {
    snapToNearest()
  }
}

const applyInertia = () => {
  const deceleration = 0.003
  let currentVelocity = velocity.value
  let currentScroll = scrollTop.value
  let lastTime = performance.now()
  
  const animate = () => {
    const now = performance.now()
    const deltaTime = now - lastTime
    
    const decelFactor = Math.exp(-deceleration * deltaTime)
    currentVelocity *= decelFactor
    
    const deltaScroll = currentVelocity * deltaTime
    currentScroll = clampScroll(currentScroll + deltaScroll)
    scrollTop.value = currentScroll
    
    lastTime = now
    
    if (Math.abs(currentVelocity) > 0.1) {
      animationFrameId.value = requestAnimationFrame(animate)
    } else {
      snapToNearest()
    }
  }
  
  animationFrameId.value = requestAnimationFrame(animate)
}

const snapToNearest = () => {
  const snappedIndex = Math.round(scrollTop.value / itemHeight)
  scrollToIndex(snappedIndex, true)
}

watch(() => props.modelValue, (newValue) => {
  const index = props.options.indexOf(newValue)
  if (index !== -1 && !isDragging.value) {
    scrollToIndex(index, false)
  }
})

watch(() => props.options, () => {
  const index = props.options.indexOf(props.modelValue)
  if (index !== -1) {
    scrollToIndex(index, true)
  }
})

onMounted(() => {
  nextTick(() => {
    const index = props.options.indexOf(props.modelValue)
    if (index !== -1) {
      scrollToIndex(index, false)
    }
  })
})

onUnmounted(() => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
  }
})
</script>

<template>
  <div 
    class="wheel-container"
    @touchstart.passive="onTouchStart"
    @touchmove.passive="onTouchMove"
    @touchend="onTouchEnd"
    @mousedown="onTouchStart"
    @mousemove="onTouchMove"
    @mouseup="onTouchEnd"
    @mouseleave="onTouchEnd"
  >
    <div class="wheel-wrapper">
      <div 
        v-for="(option, index) in paddedOptions" 
        :key="index"
        class="wheel-item"
        :style="getItemStyle(index)"
      >
        <span 
          class="wheel-text"
          :class="{
            'wheel-text-selected': option !== null && option === modelValue
          }"
        >
          {{ option !== null ? option : '' }}
        </span>
      </div>
    </div>
    
    <div class="selection-indicator">
      <div class="selection-line top"></div>
      <div class="selection-line bottom"></div>
    </div>
  </div>
</template>

<style scoped>
.wheel-container {
  position: relative;
  height: calc(44px * 7);
  width: 100%;
  overflow: hidden;
  perspective: 450px;
  perspective-origin: 50% 50%;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.wheel-container:active {
  cursor: grabbing;
}

.wheel-wrapper {
  position: absolute;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wheel-item {
  position: absolute;
  width: 100%;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-origin: center center;
  will-change: transform, opacity;
  backface-visibility: hidden;
}

.wheel-text {
  font-size: 21px;
  font-weight: 400;
  color: #1d1d1f;
  transition: color 0.1s ease, font-weight 0.1s ease;
}

.wheel-text-selected {
  font-weight: 600;
  color: #007aff;
}

.selection-indicator {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  height: 44px;
  pointer-events: none;
}

.selection-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: #d1d1d6;
}

.selection-line.top {
  top: 0;
}

.selection-line.bottom {
  bottom: 0;
}
</style>
