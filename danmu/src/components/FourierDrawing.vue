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
          @input="onCircleCountChange"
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
let drawingPath = []
let fourierCoefficients = []

const targetPoints = generateHeartShape()

function generateHeartShape() {
  const points = []
  const numPoints = 300
  
  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * 2 * Math.PI
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    points.push({ x: x * 8, y: y * 8 })
  }
  
  return points
}

function computeDFT() {
  const N = targetPoints.length
  const coefficients = []
  
  for (let k = 0; k < N; k++) {
    let re = 0
    let im = 0
    
    for (let n = 0; n < N; n++) {
      const angle = (2 * Math.PI * k * n) / N
      re += targetPoints[n].x * Math.cos(angle) + targetPoints[n].y * Math.sin(angle)
      im += targetPoints[n].y * Math.cos(angle) - targetPoints[n].x * Math.sin(angle)
    }
    
    re = re / N
    im = im / N
    
    const amplitude = Math.sqrt(re * re + im * im)
    const phase = Math.atan2(im, re)
    
    let freq = k
    if (k > N / 2) {
      freq = k - N
    }
    
    coefficients.push({
      re,
      im,
      amplitude,
      phase,
      frequency: freq
    })
  }
  
  return coefficients
}

function reorganizeCoefficients(coeffs) {
  const N = coeffs.length
  const result = []
  
  result.push(coeffs[0])
  
  for (let k = 1; k <= Math.floor(N / 2); k++) {
    const positiveIndex = k
    const negativeIndex = N - k
    
    const positiveCoeff = coeffs[positiveIndex]
    const negativeCoeff = coeffs[negativeIndex]
    
    if (positiveCoeff && positiveCoeff.amplitude > 0.01) {
      result.push({
        ...positiveCoeff,
        frequency: k
      })
    }
    
    if (negativeCoeff && negativeCoeff.amplitude > 0.01 && k !== N - k) {
      result.push({
        ...negativeCoeff,
        frequency: -k
      })
    }
  }
  
  return result
}

function sortByFrequency(coeffs) {
  return coeffs.sort((a, b) => {
    const absA = Math.abs(a.frequency)
    const absB = Math.abs(b.frequency)
    
    if (absA !== absB) {
      return absA - absB
    }
    
    return a.frequency - b.frequency
  })
}

function updateCoefficients() {
  const rawCoeffs = computeDFT()
  const reorganized = reorganizeCoefficients(rawCoeffs)
  fourierCoefficients = sortByFrequency(reorganized)
}

function onCircleCountChange() {
  resetAnimation()
}

function resetAnimation() {
  time = 0
  drawingPath = []
  ctx.fillStyle = 'rgba(26, 26, 46, 1)'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
}

function togglePlay() {
  isPlaying.value = !isPlaying.value
  if (isPlaying.value) {
    animate()
  }
}

function draw() {
  if (!ctx) return
  
  ctx.fillStyle = 'rgba(26, 26, 46, 0.15)'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  
  const centerX = canvasWidth / 2
  const centerY = canvasHeight / 2
  
  let currentX = centerX
  let currentY = centerY
  const numCircles = Math.min(circleCount.value, fourierCoefficients.length)
  
  for (let i = 0; i < numCircles; i++) {
    const coeff = fourierCoefficients[i]
    const prevX = currentX
    const prevY = currentY
    
    const angle = coeff.frequency * time + coeff.phase
    
    const nextX = prevX + coeff.amplitude * Math.cos(angle)
    const nextY = prevY + coeff.amplitude * Math.sin(angle)
    
    if (coeff.amplitude > 0.5) {
      ctx.strokeStyle = `rgba(100, 150, 255, ${Math.max(0.1, 0.6 - i * 0.02)})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(prevX, prevY, coeff.amplitude, 0, 2 * Math.PI)
      ctx.stroke()
    }
    
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.8)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(prevX, prevY)
    ctx.lineTo(nextX, nextY)
    ctx.stroke()
    
    currentX = nextX
    currentY = nextY
  }
  
  const lastPoint = drawingPath[drawingPath.length - 1]
  if (!lastPoint || 
      Math.abs(lastPoint.x - currentX) > 0.5 || 
      Math.abs(lastPoint.y - currentY) > 0.5) {
    drawingPath.push({ x: currentX, y: currentY })
  }
  
  if (drawingPath.length > 1) {
    ctx.strokeStyle = '#ff6b6b'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(drawingPath[0].x, drawingPath[0].y)
    
    for (let i = 1; i < drawingPath.length; i++) {
      ctx.lineTo(drawingPath[i].x, drawingPath[i].y)
    }
    ctx.stroke()
  }
  
  ctx.fillStyle = '#ff6b6b'
  ctx.beginPath()
  ctx.arc(currentX, currentY, 6, 0, 2 * Math.PI)
  ctx.fill()
  
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(currentX, currentY, 6, 0, 2 * Math.PI)
  ctx.stroke()
  
  time += 0.008
  
  if (time > 2 * Math.PI) {
    time = 0
    drawingPath = []
    ctx.fillStyle = 'rgba(26, 26, 46, 1)'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  }
}

function animate() {
  if (!isPlaying.value) return
  
  draw()
  animationId = requestAnimationFrame(animate)
}

onMounted(() => {
  ctx = canvas.value.getContext('2d')
  updateCoefficients()
  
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
  onCircleCountChange()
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
