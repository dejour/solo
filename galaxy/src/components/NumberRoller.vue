<template>
  <div class="number-roller" :class="{ 'is-ready': isReady }">
    <div class="number-roller__digits">
      <TransitionGroup name="digit-group" tag="div" class="digit-columns">
        <template v-for="(digit, index) in displayDigits" :key="digitIndexKey(index)">
          <div v-if="digit.type === 'separator'" class="digit-separator">
            <span class="separator-char">{{ digit.value }}</span>
          </div>
          <div
            v-else
            class="digit-column"
            :style="getColumnStyle(index)"
          >
            <div
              class="digit-track"
              :style="getTrackStyle(index)"
              :data-current="digit.value"
            >
              <div
                v-for="num in digitSequence"
                :key="num"
                class="digit-item"
                :data-value="num"
              >
                {{ num }}
              </div>
            </div>
            <div class="digit-mask"></div>
          </div>
        </template>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'

interface DigitItem {
  type: 'digit' | 'separator'
  value: string | number
  index: number
}

interface Props {
  value: number | string
  duration?: number
  delay?: number
  digitHeight?: number
  showSeparator?: boolean
  separator?: string
  easing?: string
  minDigits?: number
  autoplay?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  duration: 2000,
  delay: 0,
  digitHeight: 48,
  showSeparator: true,
  separator: ',',
  easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
  minDigits: 0,
  autoplay: true
})

const emit = defineEmits<{
  (e: 'start'): void
  (e: 'finish'): void
}>()

const isReady = ref(false)
const isAnimating = ref(false)
const startTimestamp = ref<number>(0)
const animationFrameId = ref<number>(0)
const currentProgress = ref(0)

const digitSequence = computed(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])

const numericValue = computed(() => {
  const val = typeof props.value === 'string' ? parseFloat(props.value) : props.value
  return isNaN(val) ? 0 : val
})

const targetDigits = computed(() => {
  const str = Math.floor(numericValue.value).toString()
  const padded = str.padStart(props.minDigits, '0')
  return padded.split('').map(Number)
})

const displayDigits = computed<DigitItem[]>(() => {
  const digits = targetDigits.value
  const result: DigitItem[] = []
  let digitIndex = 0

  for (let i = digits.length - 1; i >= 0; i--) {
    result.unshift({
      type: 'digit',
      value: digits[i],
      index: digitIndex
    })
    digitIndex++

    if (i > 0 && (digits.length - i) % 3 === 0 && props.showSeparator) {
      result.unshift({
        type: 'separator',
        value: props.separator,
        index: -1
      })
    }
  }

  return result
})

const getCurrentOffset = (digitIndex: number, targetDigit: number): number => {
  if (!isAnimating.value) {
    return targetDigit * props.digitHeight
  }

  const progress = currentProgress.value
  
  const totalCycles = 3 + digitIndex * 0.5
  const slowdownStart = 0.7
  const slowdownProgress = progress > slowdownStart
    ? (progress - slowdownStart) / (1 - slowdownStart)
    : 0
  
  const fastOffset = (totalCycles * 10 + targetDigit) * props.digitHeight
  const targetOffset = targetDigit * props.digitHeight
  
  if (progress < slowdownStart) {
    const fastProgress = progress / slowdownStart
    const eased = 1 - Math.pow(1 - fastProgress, 3)
    return fastOffset * eased
  } else {
    const slowEased = 1 - Math.pow(1 - slowdownProgress, 4)
    return fastOffset + (targetOffset - fastOffset) * slowEased
  }
}

const digitIndexKey = (index: number): string => {
  return `${index}-${displayDigits.value[index]?.type}`
}

const getColumnStyle = (index: number): Record<string, string> => {
  return {
    height: `${props.digitHeight}px`,
    transitionDelay: `${index * 50}ms`
  }
}

const getTrackStyle = (index: number): Record<string, string> => {
  const digitItems = displayDigits.value.filter(d => d.type === 'digit')
  const digitIndex = digitItems.findIndex(d => d.index === displayDigits.value[index].index)
  
  if (digitIndex === -1) {
    return { transform: 'translateY(0)' }
  }

  const targetDigit = digitItems[digitIndex]?.value as number ?? 0
  const offset = getCurrentOffset(digitIndex, targetDigit)
  
  return {
    transform: `translateY(-${offset}px)`,
    transition: isAnimating.value ? 'none' : `transform 0.6s ${props.easing}`
  }
}

const animate = (timestamp: number) => {
  if (!startTimestamp.value) {
    startTimestamp.value = timestamp
  }

  const elapsed = timestamp - startTimestamp.value - props.delay
  
  if (elapsed < 0) {
    animationFrameId.value = requestAnimationFrame(animate)
    return
  }

  const progress = Math.min(elapsed / props.duration, 1)
  
  const easedProgress = 1 - Math.pow(1 - progress, 3)
  currentProgress.value = easedProgress

  if (progress < 1) {
    animationFrameId.value = requestAnimationFrame(animate)
  } else {
    isAnimating.value = false
    currentProgress.value = 1
    emit('finish')
  }
}

const startAnimation = () => {
  if (isAnimating.value) return
  
  emit('start')
  isAnimating.value = true
  currentProgress.value = 0
  startTimestamp.value = 0
  
  cancelAnimationFrame(animationFrameId.value)
  animationFrameId.value = requestAnimationFrame(animate)
}

const stopAnimation = () => {
  cancelAnimationFrame(animationFrameId.value)
  isAnimating.value = false
}

watch(() => props.value, () => {
  if (isReady.value && props.autoplay) {
    nextTick(() => {
      startAnimation()
    })
  }
}, { deep: false })

onMounted(() => {
  nextTick(() => {
    isReady.value = true
    if (props.autoplay) {
      setTimeout(() => {
        startAnimation()
      }, 100)
    }
  })
})

defineExpose({
  start: startAnimation,
  stop: stopAnimation
})
</script>

<style lang="less" scoped>
.number-roller {
  display: inline-block;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
  font-weight: 700;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.5s ease, transform 0.5s ease;

  &.is-ready {
    opacity: 1;
    transform: translateY(0);
  }
}

.number-roller__digits {
  display: inline-flex;
  align-items: stretch;
}

.digit-columns {
  display: flex;
  align-items: center;
  gap: 2px;
}

.digit-column {
  position: relative;
  width: 1.2em;
  overflow: hidden;
  border-radius: 6px;
  background: linear-gradient(180deg, 
    rgba(30, 30, 50, 0.9) 0%, 
    rgba(40, 40, 70, 0.95) 50%, 
    rgba(30, 30, 50, 0.9) 100%
  );
  box-shadow: 
    inset 0 2px 8px rgba(0, 0, 0, 0.4),
    0 4px 12px rgba(0, 0, 0, 0.3);
  
  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, 
      transparent, 
      rgba(255, 255, 255, 0.1), 
      transparent
    );
    z-index: 10;
  }

  &::before {
    top: 0;
  }

  &::after {
    bottom: 0;
  }
}

.digit-track {
  display: flex;
  flex-direction: column;
  will-change: transform;
}

.digit-item {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85em;
  line-height: 1;
  color: #ffffff;
  text-shadow: 
    0 0 10px rgba(255, 255, 255, 0.5),
    0 2px 4px rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
}

.digit-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  background: linear-gradient(180deg,
    rgba(26, 26, 46, 0.8) 0%,
    transparent 30%,
    transparent 70%,
    rgba(26, 26, 46, 0.8) 100%
  );
  z-index: 5;
}

.digit-separator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 2px;
}

.separator-char {
  font-size: 0.8em;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.4);
}

.digit-group-enter-active,
.digit-group-leave-active {
  transition: all 0.3s ease;
}

.digit-group-enter-from {
  opacity: 0;
  transform: scale(0.8);
}

.digit-group-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
