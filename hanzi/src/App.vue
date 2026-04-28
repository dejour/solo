<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import characterData from './characterData.js'

const characters = ['新', '年', '快', '乐']

const allStrokes = ref([])
const strokeProgress = ref([])
const strokeLengths = ref([])
const isAnimating = ref(false)
const animationFrameId = ref(null)
const currentStrokeIndex = ref(0)

const strokeSpeed = 0.005
const betweenStrokeDelay = 100
const betweenCharDelay = 500

const getCharStrokeCount = (charIdx) => {
  const char = characters[charIdx]
  return characterData[char]?.strokes?.length || 0
}

const getGlobalIndex = (charIdx, strokeIdx) => {
  let count = 0
  for (let i = 0; i < charIdx; i++) {
    count += getCharStrokeCount(i)
  }
  return count + strokeIdx
}

const isLastStrokeOfChar = (globalIndex) => {
  let sum = 0
  for (let i = 0; i < characters.length; i++) {
    const charCount = getCharStrokeCount(i)
    sum += charCount
    if (globalIndex === sum - 1) {
      return true
    }
  }
  return false
}

const initializeStrokes = () => {
  allStrokes.value = []
  strokeProgress.value = []
  strokeLengths.value = []
  
  characters.forEach((char) => {
    const data = characterData[char]
    if (data && data.strokes) {
      data.strokes.forEach((strokePath) => {
        allStrokes.value.push(strokePath)
        strokeProgress.value.push(0)
        strokeLengths.value.push(0)
      })
    }
  })
}

const measureStrokeLengths = () => {
  const svg = document.getElementById('hanzi-svg')
  if (!svg) return
  
  const paths = svg.querySelectorAll('path')
  paths.forEach((pathEl, index) => {
    try {
      const length = pathEl.getTotalLength()
      strokeLengths.value[index] = length || 500
    } catch (e) {
      strokeLengths.value[index] = 500
    }
  })
}

const resetAnimation = () => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }
  
  isAnimating.value = false
  currentStrokeIndex.value = 0
  
  for (let i = 0; i < strokeProgress.value.length; i++) {
    strokeProgress.value[i] = 0
  }
}

const animateLoop = () => {
  if (!isAnimating.value) return
  
  if (currentStrokeIndex.value >= allStrokes.value.length) {
    isAnimating.value = false
    return
  }
  
  const currentLength = strokeLengths.value[currentStrokeIndex.value] || 500
  strokeProgress.value[currentStrokeIndex.value] += strokeSpeed
  
  if (strokeProgress.value[currentStrokeIndex.value] >= 1) {
    strokeProgress.value[currentStrokeIndex.value] = 1
    
    const nextIndex = currentStrokeIndex.value + 1
    
    if (nextIndex < allStrokes.value.length) {
      const delay = isLastStrokeOfChar(currentStrokeIndex.value) 
        ? betweenCharDelay 
        : betweenStrokeDelay
      
      setTimeout(() => {
        currentStrokeIndex.value = nextIndex
        animationFrameId.value = requestAnimationFrame(animateLoop)
      }, delay)
      return
    } else {
      isAnimating.value = false
      return
    }
  }
  
  animationFrameId.value = requestAnimationFrame(animateLoop)
}

const startAnimation = async () => {
  if (isAnimating.value) return
  
  resetAnimation()
  
  await nextTick()
  
  measureStrokeLengths()
  
  isAnimating.value = true
  animationFrameId.value = requestAnimationFrame(animateLoop)
}

const replay = () => {
  if (isAnimating.value) return
  startAnimation()
}

onMounted(() => {
  initializeStrokes()
  
  setTimeout(() => {
    startAnimation()
  }, 800)
})

onUnmounted(() => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
  }
})
</script>

<template>
  <div class="container">
    <div class="content-wrapper">
      <svg 
        id="hanzi-svg"
        viewBox="0 0 1800 350" 
        class="hanzi-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g 
          v-for="(char, charIdx) in characters" 
          :key="char"
          :transform="`translate(${charIdx * 450}, 0) scale(0.32, -0.32) translate(200, -950)`"
        >
          <g class="character-group">
            <path
              v-for="(strokeData, strokeIdx) in characterData[char]?.strokes"
              :key="`${char}-${strokeIdx}`"
              :d="strokeData"
              fill="none"
              stroke="#e63946"
              stroke-width="18"
              stroke-linecap="round"
              stroke-linejoin="round"
              :style="{
                strokeDasharray: strokeLengths[getGlobalIndex(charIdx, strokeIdx)] || 500,
                strokeDashoffset: (strokeLengths[getGlobalIndex(charIdx, strokeIdx)] || 500) * (1 - (strokeProgress[getGlobalIndex(charIdx, strokeIdx)] || 0))
              }"
            />
          </g>
        </g>
      </svg>
    </div>
    
    <div class="controls">
      <button 
        @click="replay" 
        :disabled="isAnimating"
        class="replay-btn"
      >
        {{ isAnimating ? '书写中...' : '重播' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 20px;
}

.content-wrapper {
  width: 100%;
  max-width: 1000px;
  margin-bottom: 60px;
}

.hanzi-svg {
  width: 100%;
  height: auto;
  display: block;
}

.controls {
  display: flex;
  justify-content: center;
}

.replay-btn {
  padding: 14px 42px;
  font-size: 1rem;
  font-weight: 500;
  color: white;
  background: linear-gradient(135deg, #e63946 0%, #ff6b6b 100%);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(230, 57, 70, 0.4);
  letter-spacing: 2px;
}

.replay-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(230, 57, 70, 0.6);
}

.replay-btn:active:not(:disabled) {
  transform: translateY(0);
}

.replay-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

@media (max-width: 768px) {
  .content-wrapper {
    max-width: 100%;
    margin-bottom: 40px;
  }
  
  .replay-btn {
    padding: 12px 36px;
    font-size: 0.95rem;
  }
}
</style>
