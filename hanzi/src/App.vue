<script setup>
import { ref, onMounted, nextTick } from 'vue'

const characters = ['新', '年', '快', '乐']

const characterStrokes = {
  '新': [
    { d: 'M 60 120 Q 100 100, 150 85 T 240 70', char: '新', index: 0 },
    { d: 'M 60 120 Q 80 150, 100 170 T 140 190', char: '新', index: 1 },
    { d: 'M 80 150 L 220 150', char: '新', index: 2 },
    { d: 'M 150 150 L 150 220', char: '新', index: 3 },
    { d: 'M 260 70 L 290 120 L 290 180', char: '新', index: 4 },
    { d: 'M 250 130 L 360 130', char: '新', index: 5 },
    { d: 'M 310 70 L 310 180', char: '新', index: 6 },
    { d: 'M 300 160 L 400 160', char: '新', index: 7 },
    { d: 'M 310 110 Q 340 130, 380 145 T 410 155', char: '新', index: 8 },
    { d: 'M 280 190 Q 320 210, 360 215 T 420 205', char: '新', index: 9 },
    { d: 'M 355 190 L 355 225', char: '新', index: 10 },
    { d: 'M 375 190 Q 390 220, 405 245', char: '新', index: 11 }
  ],
  '年': [
    { d: 'M 80 80 L 320 80', char: '年', index: 0 },
    { d: 'M 200 80 L 200 260', char: '年', index: 1 },
    { d: 'M 100 130 L 300 130', char: '年', index: 2 },
    { d: 'M 100 190 L 300 190', char: '年', index: 3 },
    { d: 'M 80 240 L 320 240', char: '年', index: 4 }
  ],
  '快': [
    { d: 'M 80 80 L 80 220', char: '快', index: 0 },
    { d: 'M 60 100 L 160 100', char: '快', index: 1 },
    { d: 'M 60 180 L 160 180', char: '快', index: 2 },
    { d: 'M 200 80 L 380 80', char: '快', index: 3 },
    { d: 'M 290 80 L 290 220', char: '快', index: 4 },
    { d: 'M 210 140 L 370 140', char: '快', index: 5 },
    { d: 'M 190 200 L 390 200', char: '快', index: 6 }
  ],
  '乐': [
    { d: 'M 80 80 L 420 80', char: '乐', index: 0 },
    { d: 'M 250 80 L 250 280', char: '乐', index: 1 },
    { d: 'M 130 140 L 370 140', char: '乐', index: 2 },
    { d: 'M 170 200 L 330 200', char: '乐', index: 3 },
    { d: 'M 80 260 L 420 260', char: '乐', index: 4 }
  ]
}

const allStrokes = ref([])
const pathElements = ref([])
const isAnimating = ref(false)
const animationFrameId = ref(null)
const currentStrokeIndex = ref(0)
const strokeProgress = ref([])
const strokeLengths = ref([])

const strokeSpeed = 0.008
const betweenStrokeDelay = 150
const betweenCharDelay = 600
const initialDelay = 1000

const initializeStrokes = () => {
  allStrokes.value = []
  strokeProgress.value = []
  strokeLengths.value = []
  
  characters.forEach(char => {
    const strokes = characterStrokes[char] || []
    strokes.forEach(stroke => {
      allStrokes.value.push({
        ...stroke,
        id: `${stroke.char}-${stroke.index}`
      })
      strokeProgress.value.push(0)
      strokeLengths.value.push(0)
    })
  })
}

const resetAnimation = () => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }
  
  isAnimating.value = false
  currentStrokeIndex.value = 0
  
  strokeProgress.value = strokeProgress.value.map(() => 0)
}

const measureStrokeLengths = () => {
  pathElements.value.forEach((el, index) => {
    if (el) {
      try {
        strokeLengths.value[index] = el.getTotalLength() || 500
      } catch (e) {
        strokeLengths.value[index] = 500
      }
    } else {
      strokeLengths.value[index] = 500
    }
  })
}

const isLastStrokeOfCharacter = (strokeIndex) => {
  if (strokeIndex >= allStrokes.value.length) return false
  
  const currentChar = allStrokes.value[strokeIndex].char
  const nextStroke = allStrokes.value[strokeIndex + 1]
  
  return !nextStroke || nextStroke.char !== currentChar
}

const startAnimation = async () => {
  if (isAnimating.value) return
  
  resetAnimation()
  
  await nextTick()
  
  measureStrokeLengths()
  
  isAnimating.value = true
  
  const animate = (timestamp) => {
    if (!isAnimating.value) return
    
    if (currentStrokeIndex.value < allStrokes.value.length) {
      const currentLength = strokeLengths.value[currentStrokeIndex.value] || 500
      strokeProgress.value[currentStrokeIndex.value] += strokeSpeed
      
      if (strokeProgress.value[currentStrokeIndex.value] >= 1) {
        strokeProgress.value[currentStrokeIndex.value] = 1
        
        const nextIndex = currentStrokeIndex.value + 1
        
        if (nextIndex < allStrokes.value.length) {
          const delay = isLastStrokeOfCharacter(currentStrokeIndex.value) 
            ? betweenCharDelay 
            : betweenStrokeDelay
          
          setTimeout(() => {
            currentStrokeIndex.value = nextIndex
            animationFrameId.value = requestAnimationFrame(animate)
          }, delay)
          return
        } else {
          isAnimating.value = false
          return
        }
      }
      
      animationFrameId.value = requestAnimationFrame(animate)
    }
  }
  
  animationFrameId.value = requestAnimationFrame(animate)
}

const replay = () => {
  if (isAnimating.value) return
  
  resetAnimation()
  
  setTimeout(() => {
    startAnimation()
  }, 300)
}

onMounted(() => {
  initializeStrokes()
  
  setTimeout(() => {
    startAnimation()
  }, initialDelay)
})
</script>

<template>
  <div class="container">
    <div class="content-wrapper">
      <svg 
        viewBox="0 0 1800 350" 
        class="hanzi-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g 
          v-for="(char, charIndex) in characters" 
          :key="char"
          :transform="`translate(${charIndex * 450}, 0)`"
        >
          <g class="character">
            <path
              v-for="stroke in characterStrokes[char]"
              :key="`${stroke.char}-${stroke.index}`"
              :ref="el => {
                const charStrokes = characters.slice(0, charIndex).reduce(
                  (sum, c) => sum + (characterStrokes[c]?.length || 0), 0
                )
                if (el) pathElements[charStrokes + stroke.index] = el
              }"
              :d="stroke.d"
              fill="none"
              stroke="#e63946"
              stroke-width="16"
              stroke-linecap="round"
              stroke-linejoin="round"
              :style="{
                strokeDasharray: (() => {
                  const charStrokes = characters.slice(0, charIndex).reduce(
                    (sum, c) => sum + (characterStrokes[c]?.length || 0), 0
                  )
                  const globalIndex = charStrokes + stroke.index
                  return strokeLengths[globalIndex] || 500
                })(),
                strokeDashoffset: (() => {
                  const charStrokes = characters.slice(0, charIndex).reduce(
                    (sum, c) => sum + (characterStrokes[c]?.length || 0), 0
                  )
                  const globalIndex = charStrokes + stroke.index
                  const length = strokeLengths[globalIndex] || 500
                  return length * (1 - (strokeProgress[globalIndex] || 0))
                })()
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
