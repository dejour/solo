<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

interface NumberRollerProps {
  value: number | string
  duration?: number
  easing?: 'linear' | 'easeOut' | 'easeInOut'
  delay?: number
  autoStart?: boolean
  fontSize?: string
  fontWeight?: string
  color?: string
  bgColor?: string
  stagger?: boolean
}

const props = withDefaults(defineProps<NumberRollerProps>(), {
  duration: 3000,
  easing: 'easeOut',
  delay: 0,
  autoStart: true,
  fontSize: '48px',
  fontWeight: 'bold',
  color: '#ffffff',
  bgColor: 'transparent',
  stagger: false
})

const emit = defineEmits<{
  (e: 'start'): void
  (e: 'finish'): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const isAnimating = ref(false)
const animationProgress = ref(0)

interface DigitInfo {
  type: 'digit' | 'separator' | 'decimal' | 'minus'
  value: number
  char: string
}

const parsedDigits = computed<DigitInfo[]>(() => {
  const strValue = String(props.value)
  const result: DigitInfo[] = []
  
  const parts = strValue.split('.')
  const integerPart = parts[0]
  const decimalPart = parts[1] || ''
  
  const isNegative = integerPart.startsWith('-')
  const absInteger = isNegative ? integerPart.slice(1) : integerPart
  
  if (isNegative) {
    result.push({ type: 'minus', value: 0, char: '-' })
  }
  
  const withCommas = absInteger.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  for (const char of withCommas) {
    if (char === ',') {
      result.push({ type: 'separator', value: 0, char: ',' })
    } else {
      result.push({ type: 'digit', value: parseInt(char), char })
    }
  }
  
  if (decimalPart) {
    result.push({ type: 'decimal', value: 0, char: '.' })
    for (const char of decimalPart) {
      result.push({ type: 'digit', value: parseInt(char), char })
    }
  }
  
  return result
})

const easingFunctions: Record<string, (t: number) => number> = {
  linear: (t: number) => t,
  easeOut: (t: number) => 1 - Math.pow(1 - t, 3),
  easeInOut: (t: number) => {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2
  }
}

let animationFrameId: number | null = null
let startTime: number | null = null
let delayTimer: number | null = null

const getDigitOffset = (digitInfo: DigitInfo, progress: number): number => {
  if (digitInfo.type !== 'digit') return 0
  
  const easingFn = easingFunctions[props.easing]
  const easedProgress = easingFn(progress)
  
  if (props.stagger) {
    const digitIndex = parsedDigits.value
      .filter(d => d.type === 'digit')
      .indexOf(digitInfo)
    
    const digitCount = parsedDigits.value.filter(d => d.type === 'digit').length
    const staggerDelay = (digitIndex / Math.max(digitCount, 1)) * 0.3
    const localProgress = Math.max(0, Math.min(1, (easedProgress - staggerDelay) / (1 - staggerDelay)))
    
    if (localProgress <= 0) return 0
    if (localProgress >= 1) return digitInfo.value
    
    const cycles = 3 + digitIndex * 0.5
    const totalScroll = cycles * 10 + digitInfo.value
    
    return localProgress * totalScroll
  } else {
    if (easedProgress <= 0) return 0
    if (easedProgress >= 1) return digitInfo.value
    
    const cycles = 3
    const totalScroll = cycles * 10 + digitInfo.value
    
    return easedProgress * totalScroll
  }
}

const updateAnimation = (timestamp: number) => {
  if (startTime === null) startTime = timestamp
  
  const elapsed = timestamp - startTime
  const progress = Math.min(1, elapsed / props.duration)
  
  animationProgress.value = progress
  
  if (progress < 1) {
    animationFrameId = requestAnimationFrame(updateAnimation)
  } else {
    isAnimating.value = false
    emit('finish')
  }
}

const startAnimation = () => {
  if (isAnimating.value) return
  
  isAnimating.value = true
  animationProgress.value = 0
  startTime = null
  
  emit('start')
  
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  
  animationFrameId = requestAnimationFrame(updateAnimation)
}

const stopAnimation = () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  if (delayTimer) {
    clearTimeout(delayTimer)
    delayTimer = null
  }
  isAnimating.value = false
}

watch(() => props.value, () => {
  nextTick(() => {
    if (props.autoStart) {
      start()
    }
  })
})

const start = () => {
  stopAnimation()
  
  if (props.delay > 0) {
    delayTimer = window.setTimeout(() => {
      startAnimation()
    }, props.delay)
  } else {
    startAnimation()
  }
}

const reset = () => {
  stopAnimation()
  animationProgress.value = 0
}

const restart = () => {
  reset()
  nextTick(() => start())
}

defineExpose({
  start,
  stop: stopAnimation,
  reset,
  restart
})

onMounted(() => {
  if (props.autoStart) {
    start()
  }
})

onUnmounted(() => {
  stopAnimation()
})
</script>

<template>
  <div 
    ref="containerRef"
    class="number-roller-container"
    :style="{
      fontSize,
      fontWeight,
      color,
      backgroundColor: bgColor
    }"
  >
    <div 
      v-for="(digitInfo, index) in parsedDigits" 
      :key="index"
      class="digit-wrapper"
      :class="{
        'is-separator': digitInfo.type === 'separator' || digitInfo.type === 'decimal' || digitInfo.type === 'minus'
      }"
    >
      <template v-if="digitInfo.type === 'digit'">
        <div class="digit-scroll-container" :style="{ height: fontSize }">
          <div 
            class="digit-scroll-track"
            :style="{
              transform: `translateY(${-getDigitOffset(digitInfo, animationProgress) * 100}%)`,
              transition: isAnimating ? 'none' : 'transform 0.1s ease-out'
            }"
          >
            <div 
              v-for="cycle in 5" 
              :key="'cycle-' + cycle"
            >
              <div 
                v-for="num in 10" 
                :key="(cycle - 1) * 10 + (num - 1)"
                class="digit-item"
                :style="{ height: fontSize, lineHeight: fontSize }"
              >
                {{ (num - 1) }}
              </div>
            </div>
          </div>
        </div>
      </template>
      
      <template v-else>
        <span class="static-char" :style="{ height: fontSize, lineHeight: fontSize }">
          {{ digitInfo.char }}
        </span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.number-roller-container {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-variant-numeric: tabular-nums;
  padding: 8px 16px;
  border-radius: 8px;
}

.digit-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.digit-scroll-container {
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.1);
  padding: 0 4px;
}

.digit-scroll-track {
  display: flex;
  flex-direction: column;
  will-change: transform;
  backface-visibility: hidden;
}

.digit-item {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-width: 0.8em;
  user-select: none;
  flex-shrink: 0;
}

.static-char {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0.5em;
  user-select: none;
  padding: 0 2px;
}

.is-separator {
  opacity: 0.9;
}
</style>
