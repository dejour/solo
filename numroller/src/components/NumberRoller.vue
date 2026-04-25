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

interface DigitState {
  index: number
  type: 'digit' | 'separator' | 'decimal' | 'minus'
  targetValue: number
  char: string
  currentIndex: number
}

const isAnimating = ref(false)
const digitStates = ref<DigitState[]>([])

const digitInfo = computed(() => {
  const strValue = String(props.value)
  const result: { type: 'digit' | 'separator' | 'decimal' | 'minus'; value: number; char: string }[] = []
  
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
let startTime: number = 0
let delayTimer: number | null = null

const initDigitStates = () => {
  digitStates.value = digitInfo.value.map((d, i) => ({
    index: i,
    type: d.type,
    targetValue: d.value,
    char: d.char,
    currentIndex: 0
  }))
}

const getScrollCycles = (digitIndex: number, _totalDigits: number): number => {
  if (props.stagger) {
    return 2 + digitIndex * 0.5
  }
  return 3
}

const updateAnimation = () => {
  const now = performance.now()
  const elapsed = now - startTime
  const globalProgress = Math.min(1, elapsed / props.duration)
  
  const digitDigits = digitStates.value.filter(d => d.type === 'digit')
  const totalDigitCount = digitDigits.length
  
  let allFinished = true
  
  for (const state of digitStates.value) {
    if (state.type !== 'digit') continue
    
    const digitIndex = digitDigits.indexOf(state)
    
    let localProgress: number
    
    if (props.stagger) {
      const staggerDelay = (digitIndex / Math.max(totalDigitCount, 1)) * 0.2
      const localDuration = props.duration * (1 - staggerDelay)
      const localElapsed = elapsed - (staggerDelay * props.duration)
      
      if (localElapsed < 0) {
        allFinished = false
        continue
      }
      localProgress = Math.min(1, localElapsed / localDuration)
    } else {
      localProgress = globalProgress
    }
    
    const easingFn = easingFunctions[props.easing]
    const easedProgress = easingFn(localProgress)
    
    if (easedProgress < 1) {
      allFinished = false
    }
    
    const cycles = getScrollCycles(digitIndex, totalDigitCount)
    const totalDigitsToScroll = Math.floor(cycles * 10) + state.targetValue
    
    const targetIndex = Math.floor(easedProgress * totalDigitsToScroll)
    
    state.currentIndex = targetIndex
  }
  
  if (allFinished) {
    for (const state of digitStates.value) {
      if (state.type === 'digit') {
        const cycles = getScrollCycles(
          digitStates.value.filter(d => d.type === 'digit').indexOf(state),
          digitStates.value.filter(d => d.type === 'digit').length
        )
        state.currentIndex = Math.floor(cycles * 10) + state.targetValue
      }
    }
    isAnimating.value = false
    emit('finish')
    return
  }
  
  animationFrameId = requestAnimationFrame(updateAnimation)
}

const startAnimation = () => {
  if (isAnimating.value) return
  
  initDigitStates()
  isAnimating.value = true
  startTime = performance.now()
  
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
}, { deep: true })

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
  initDigitStates()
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
  initDigitStates()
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
    class="number-roller-container"
    :style="{
      fontSize,
      fontWeight,
      color,
      backgroundColor: bgColor
    }"
  >
    <div 
      v-for="state in digitStates" 
      :key="state.index"
      class="digit-wrapper"
      :class="{
        'is-separator': state.type !== 'digit'
      }"
    >
      <template v-if="state.type === 'digit'">
        <div 
          class="digit-viewport" 
          :style="{ height: fontSize }"
        >
          <div 
            class="digit-track"
            :style="{
              transform: `translateY(-${state.currentIndex * 100}%)`,
              transition: 'transform 0.05s linear'
            }"
          >
            <div 
              v-for="cycle in 8" 
              :key="'cycle-' + cycle"
            >
              <div 
                v-for="num in 10" 
                :key="(cycle - 1) * 10 + num"
                class="digit-item"
                :style="{ height: fontSize, lineHeight: fontSize }"
              >
                {{ num - 1 }}
              </div>
            </div>
          </div>
        </div>
      </template>
      
      <template v-else>
        <span class="static-char" :style="{ height: fontSize, lineHeight: fontSize }">
          {{ state.char }}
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

.digit-viewport {
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.15);
  padding: 0 6px;
}

.digit-track {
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
