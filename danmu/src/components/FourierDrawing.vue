<template>
  <div class="fourier-container">
    <div class="controls">
      <label>
        圆的数量: {{ circleCount }}
        <input 
          type="range" 
          :min="minCircles" 
          :max="maxCircles" 
          v-model.number="circleCount"
          @input="updateCircles"
        />
      </label>
      <button @click="resetAnimation">重置</button>
      <button @click="togglePlay">{{ isPlaying ? '暂停' : '播放' }}</button>
    </div>
    <canvas ref="canvas" :width="canvasWidth" :height="canvasHeight"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'

const canvas = ref(null)
const canvasWidth = 800
const canvasHeight = 600
const circleCount = ref(10)
const minCircles = 1
const maxCircles = 50
const isPlaying = ref(true)

let ctx = null
let animationId = null
let time = 0
let path = []
let fourierCoefficients = []

const targetShape = [
  { x: 0, y: 0 },
  { x: 100, y: 50 },
  { x: 150, y: 0 },
  { x: 100, y: -50 },
  { x: 0, y: 0 },
  { x: -100, y: 50 },
  { x: -150, y: 0 },
  { x: -100, y: -50 },
  { x: 0, y: 0 }
]

function generatePath() {
  path = []
  const numPoints = 200
  
  for (let i = 0; i < numPoints; i++) {
    const t = i / numPoints
    const { x, y } = getPointFromShape(t)
    path.push({ x, y })
  }
}

function getPointFromShape(t) {
  const shape = targetShape
  const totalSegments = shape.length - 1
  const segmentProgress = t * totalSegments
  const segmentIndex = Math.floor(segmentProgress)
  const localProgress = segmentProgress - segmentIndex
  
  if (segmentIndex >= totalSegments) {
    return shape[totalSegments]
  }
  
  const p1 = shape[segmentIndex]
  const p2 = shape[segmentIndex + 1]
  
  return {
    x: p1.x + (p2.x - p1.x) * localProgress,
    y: p1.y + (p2.y - p1.y) * localProgress
  }
}

function computeDFT(pathData) {
  const N = pathData.length
  const coefficients = []
  
  for (let k = 0; k < N; k++) {
    let re = 0
    let im = 0
    
    for (let n = 0; n < N; n++) {
      const angle = (2 * Math.PI * k * n) / N
      re += pathData[n].x * Math.cos(angle) + pathData[n].y * Math.sin(angle)
      im += pathData[n].y * Math.cos(angle) - pathData[n].x * Math.sin(angle)
    }
    
    re = re / N
    im = im / N
    
    const amplitude = Math.sqrt(re * re + im * im)
    const phase = Math.atan2(im, re)
    const frequency = k
    
    coefficients.push({
      re,
      im,
      amplitude,
      phase,
      frequency
    })
  }
  
  return coefficients
}

function sortCoefficients(coeffs) {
  return coeffs.sort((a, b) => b.amplitude - a.amplitude)
}

function updateCircles() {
  generatePath()
  fourierCoefficients = computeDFT(path)
  fourierCoefficients = sortCoefficients(fourierCoefficients)
  path = []
}

function resetAnimation() {
  time = 0
  path = []
}

function togglePlay() {
  isPlaying.value = !isPlaying.value
  if (isPlaying.value) {
    animate()
  }
}

function draw() {
  if (!ctx) return
  
  ctx.fillStyle = 'rgba(26, 26, 46, 0.1)'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  
  const centerX = canvasWidth / 2
  const centerY = canvasHeight / 2
  
  let x = centerX
  let y = centerY
  const numCircles = Math.min(circleCount.value, fourierCoefficients.length)
  
  for (let i = 0; i < numCircles; i++) {
    const coeff = fourierCoefficients[i]
    const prevX = x
    const prevY = y
    
    const frequency = coeff.frequency
    const amplitude = coeff.amplitude
    const phase = coeff.phase
    
    const angle = frequency * time + phase
    
    x += amplitude * Math.cos(angle)
    y += amplitude * Math.sin(angle)
    
    ctx.strokeStyle = `rgba(100, 150, 255, ${0.5 - i * 0.01})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(prevX, prevY, amplitude, 0, 2 * Math.PI)
    ctx.stroke()
    
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.7)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(prevX, prevY)
    ctx.lineTo(x, y)
    ctx.stroke()
  }
  
  if (path.length === 0 || 
      Math.abs(path[path.length - 1].x - x) > 0.1 || 
      Math.abs(path[path.length - 1].y - y) > 0.1) {
    path.push({ x, y })
  }
  
  if (path.length > 1) {
    ctx.strokeStyle = '#ff6b6b'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(path[0].x, path[0].y)
    
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(path[i].x, path[i].y)
    }
    ctx.stroke()
  }
  
  ctx.fillStyle = '#ff6b6b'
  ctx.beginPath()
  ctx.arc(x, y, 5, 0, 2 * Math.PI)
  ctx.fill()
  
  time += 0.02
  
  if (time > 2 * Math.PI) {
    time = 0
    path = []
  }
}

function animate() {
  if (!isPlaying.value) return
  
  draw()
  animationId = requestAnimationFrame(animate)
}

onMounted(() => {
  ctx = canvas.value.getContext('2d')
  generatePath()
  fourierCoefficients = computeDFT(path)
  fourierCoefficients = sortCoefficients(fourierCoefficients)
  path = []
  
  ctx.fillStyle = 'rgba(26, 26, 46, 1)'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  
  animate()
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})

watch(circleCount, () => {
  updateCircles()
})
</script>

<style scoped>
.fourier-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.controls {
  display: flex;
  align-items: center;
  gap: 20px;
  background: rgba(255, 255, 255, 0.1);
  padding: 15px 25px;
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  cursor: pointer;
}

input[type="range"] {
  width: 200px;
  height: 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.2);
  outline: none;
  -webkit-appearance: none;
  cursor: pointer;
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff6b6b;
  cursor: pointer;
  transition: background 0.3s;
}

input[type="range"]::-webkit-slider-thumb:hover {
  background: #ff5252;
}

input[type="range"]::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff6b6b;
  cursor: pointer;
  border: none;
  transition: background 0.3s;
}

input[type="range"]::-moz-range-thumb:hover {
  background: #ff5252;
}

button {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

button:active {
  transform: translateY(0);
}

canvas {
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  background: #1a1a2e;
}
</style>
