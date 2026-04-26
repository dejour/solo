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
      <label>
        目标形状: 
        <select v-model="selectedShape" @change="onShapeChange">
          <option value="heart">心形</option>
          <option value="star">星形</option>
          <option value="spiral">螺旋</option>
          <option value="butterfly">蝴蝶</option>
        </select>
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
const maxCircles = 60
const isPlaying = ref(true)
const selectedShape = ref('heart')

let ctx = null
let animationId = null
let time = 0
let drawingPath = []
let fourierCoefficients = []
let targetPoints = []

const shapeGenerators = {
  heart: generateHeartShape,
  star: generateStarShape,
  spiral: generateSpiralShape,
  butterfly: generateButterflyShape
}

function generateHeartShape() {
  const points = []
  const numPoints = 500
  
  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * 2 * Math.PI
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    points.push({ x: x * 10, y: y * 10 })
  }
  
  return points
}

function generateStarShape() {
  const points = []
  const numPoints = 500
  const numRays = 5
  const outerRadius = 150
  const innerRadius = 70
  
  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * 2 * Math.PI
    const ray = Math.floor((t * numRays) / (2 * Math.PI))
    const angleInRay = (t * numRays) % (2 * Math.PI)
    const isOuter = angleInRay < Math.PI
    
    const radius = isOuter ? 
      innerRadius + (outerRadius - innerRadius) * (angleInRay / Math.PI) :
      outerRadius - (outerRadius - innerRadius) * ((angleInRay - Math.PI) / Math.PI)
    
    points.push({
      x: radius * Math.cos(t),
      y: radius * Math.sin(t)
    })
  }
  
  return points
}

function generateSpiralShape() {
  const points = []
  const numPoints = 500
  const turns = 3
  const maxRadius = 150
  
  for (let i = 0; i < numPoints; i++) {
    const t = i / numPoints
    const angle = t * turns * 2 * Math.PI
    const radius = t * maxRadius
    
    points.push({
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle)
    })
  }
  
  return points
}

function generateButterflyShape() {
  const points = []
  const numPoints = 500
  
  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * 2 * Math.PI
    const x = Math.sin(t) * (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(Math.sin(t / 12), 5))
    const y = Math.cos(t) * (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(Math.sin(t / 12), 5))
    points.push({ x: x * 40, y: -y * 40 })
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

function reorganizeAndAmplifyCoefficients(coeffs) {
  const N = coeffs.length
  const result = []
  
  const dcComponent = coeffs[0]
  result.push({
    ...dcComponent,
    frequency: 0,
    displayAmplitude: dcComponent.amplitude
  })
  
  for (let k = 1; k <= Math.floor(N / 2); k++) {
    const positiveIndex = k
    const negativeIndex = N - k
    
    const positiveCoeff = coeffs[positiveIndex]
    const negativeCoeff = coeffs[negativeIndex]
    
    if (positiveCoeff) {
      const scaleFactor = 1 + Math.abs(k) * 0.02
      result.push({
        ...positiveCoeff,
        frequency: k,
        displayAmplitude: positiveCoeff.amplitude * scaleFactor
      })
    }
    
    if (negativeCoeff && k !== N - k) {
      const scaleFactor = 1 + Math.abs(k) * 0.02
      result.push({
        ...negativeCoeff,
        frequency: -k,
        displayAmplitude: negativeCoeff.amplitude * scaleFactor
      })
    }
  }
  
  return result.sort((a, b) => {
    const absA = Math.abs(a.frequency)
    const absB = Math.abs(b.frequency)
    
    if (absA !== absB) {
      return absA - absB
    }
    
    return a.frequency - b.frequency
  })
}

function updateCoefficients() {
  targetPoints = shapeGenerators[selectedShape.value]()
  const rawCoeffs = computeDFT()
  fourierCoefficients = reorganizeAndAmplifyCoefficients(rawCoeffs)
}

function onCircleCountChange() {
  resetAnimation()
}

function onShapeChange() {
  updateCoefficients()
  resetAnimation()
}

function resetAnimation() {
  time = 0
  drawingPath = []
  if (ctx) {
    ctx.fillStyle = 'rgba(26, 26, 46, 1)'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  }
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
    
    const displayAmplitude = coeff.displayAmplitude || coeff.amplitude
    const angle = coeff.frequency * time + coeff.phase
    
    const nextX = prevX + displayAmplitude * Math.cos(angle)
    const nextY = prevY + displayAmplitude * Math.sin(angle)
    
    if (displayAmplitude > 0.1) {
      const hue = (i * 10) % 360
      ctx.strokeStyle = `hsla(${hue}, 70%, 60%, ${Math.max(0.15, 0.7 - i * 0.01)})`
      ctx.lineWidth = Math.max(0.5, 1.5 - i * 0.02)
      ctx.beginPath()
      ctx.arc(prevX, prevY, displayAmplitude, 0, 2 * Math.PI)
      ctx.stroke()
    }
    
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.6)'
    ctx.lineWidth = Math.max(0.3, 1.2 - i * 0.015)
    ctx.beginPath()
    ctx.moveTo(prevX, prevY)
    ctx.lineTo(nextX, nextY)
    ctx.stroke()
    
    currentX = nextX
    currentY = nextY
  }
  
  const lastPoint = drawingPath[drawingPath.length - 1]
  if (!lastPoint || 
      Math.abs(lastPoint.x - currentX) > 0.1 || 
      Math.abs(lastPoint.y - currentY) > 0.1) {
    drawingPath.push({ x: currentX, y: currentY })
  }
  
  if (drawingPath.length > 1) {
    const gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight)
    gradient.addColorStop(0, '#ff6b6b')
    gradient.addColorStop(0.5, '#ff8e8e')
    gradient.addColorStop(1, '#ff6b6b')
    
    ctx.strokeStyle = gradient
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
  
  time += 0.006
  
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
  flex-wrap: wrap;
  align-items: center;
  gap: 15px;
  background: rgba(255, 255, 255, 0.1);
  padding: 12px 20px;
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  cursor: pointer;
}

select {
  padding: 6px 12px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  cursor: pointer;
  outline: none;
  transition: all 0.3s ease;
}

select:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.3);
}

select option {
  background: #1a1a2e;
  color: #fff;
}

input[type="range"] {
  width: 160px;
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
  padding: 8px 16px;
  font-size: 13px;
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
