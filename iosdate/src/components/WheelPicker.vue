<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

interface WheelPickerProps {
  modelValue: number
  options: number[]
  visibleCount?: number
}

const props = withDefaults(defineProps<WheelPickerProps>(), {
  visibleCount: 11
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const scrollTop = ref(0)
const itemHeight = 36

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

const calculateItemTransform = (offset: number) => {
  const absOffset = Math.abs(offset)
  
  if (absOffset > halfVisible.value + 2) {
    return {
      y: 0,
      z: -500,
      rotateX: 0,
      scale: 0.5,
      opacity: 0,
      zIndex: 0
    }
  }
  
  const cylinderRadius = 220
  
  const maxAngle = 78
  const angle = offset * (maxAngle / halfVisible.value)
  const angleRad = (angle * Math.PI) / 180
  
  const y = cylinderRadius * Math.sin(angleRad)
  const z = cylinderRadius * Math.cos(angleRad) - cylinderRadius
  
  const normalizedOffset = absOffset / halfVisible.value
  
  const scale = Math.max(0.68, 1 - normalizedOffset * 0.28)
  
  let opacity = 1
  if (normalizedOffset > 0.5) {
    opacity = 1 - (normalizedOffset - 0.5) / 0.5
  }
  opacity = Math.max(0.05, opacity)
  
  const zIndex = Math.floor(1000 - absOffset * 80)
  
  return {
    y,
    z,
    rotateX: -angle,
    scale,
    opacity,
    zIndex
  }
}

const getTransformStyle = (index: number) => {
  const scrollIndex = scrollTop.value / itemHeight
  const itemOffset = index - (halfVisible.value + 3)
  const offset = itemOffset - scrollIndex
  
  const transform = calculateItemTransform(offset)
  
  return {
    transform: `translateY(${transform.y}px) rotateX(${transform.rotateX}deg) translateZ(${transform.z}px) scale(${transform.scale})`,
    opacity: transform.opacity,
    zIndex: transform.zIndex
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
    <div class="wheel-scene">
      <div 
        v-for="(option, index) in paddedOptions" 
        :key="index"
        class="wheel-item"
        :style="getTransformStyle(index)"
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
    
    <div class="selection-frame">
      <div class="frame-border top"></div>
      <div class="frame-border bottom"></div>
    </div>
    
    <div class="gradient-mask">
      <div class="mask-top"></div>
      <div class="mask-bottom"></div>
    </div>
  </div>
</template>

<style scoped>
.wheel-container {
  position: relative;
  height: 396px;
  width: 100%;
  overflow: hidden;
  perspective: 420px;
  perspective-origin: 50% 50%;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.wheel-container:active {
  cursor: grabbing;
}

.wheel-scene {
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
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-origin: center center;
  will-change: transform, opacity;
  backface-visibility: hidden;
}

.wheel-text {
  font-size: 19px;
  font-weight: 400;
  color: #1d1d1f;
  transition: color 0.1s ease, font-weight 0.1s ease;
}

.wheel-text-selected {
  font-weight: 600;
  color: #007aff;
}

.selection-frame {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  height: 36px;
  pointer-events: none;
  background: rgba(0, 122, 255, 0.05);
}

.frame-border {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: #c7c7cc;
}

.frame-border.top {
  top: 0;
}

.frame-border.bottom {
  bottom: 0;
}

.gradient-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.mask-top {
  height: 35%;
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.97) 0%,
    rgba(255, 255, 255, 0.88) 25%,
    rgba(255, 255, 255, 0.55) 55%,
    rgba(255, 255, 255, 0) 100%
  );
}

.mask-bottom {
  height: 35%;
  background: linear-gradient(
    to top,
    rgba(255, 255, 255, 0.97) 0%,
    rgba(255, 255, 255, 0.88) 25%,
    rgba(255, 255, 255, 0.55) 55%,
    rgba(255, 255, 255, 0) 100%
  );
}
</style>
