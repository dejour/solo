<template>
  <div class="speed-test-container">
    <h1 class="title">WiFi 测速仪表盘</h1>
    
    <div class="gauge-wrapper">
      <div class="gauge-container">
        <svg :viewBox="`0 0 ${viewBoxWidth} ${viewBoxHeight}`" class="gauge-svg">
          <g :transform="`translate(${centerX}, ${centerY})`">
            <path
              v-for="(arc, index) in scaleArcs"
              :key="index"
              :d="arc.path"
              :fill="arc.color"
              class="scale-arc"
            />
            
            <g v-for="(tick, index) in scaleTicks" :key="`tick-${index}`">
              <line
                :x1="tick.innerX"
                :y1="tick.innerY"
                :x2="tick.outerX"
                :y2="tick.outerY"
                :stroke="tick.color"
                :stroke-width="tick.isMajor ? 3 : 1.5"
              />
              <text
                v-if="tick.isMajor"
                :x="tick.labelX"
                :y="tick.labelY"
                fill="#8892a6"
                :font-size="tick.value > 0 ? 14 : 12"
                text-anchor="middle"
                dominant-baseline="middle"
              >
                {{ tick.value }}
              </text>
            </g>
            
            <g class="needle-group" :transform="`rotate(${needleAngle})`">
              <circle cx="0" cy="0" :r="12" fill="#1e3a5f" stroke="#00d4ff" stroke-width="2" />
              <path
                :d="`M 0,${-needleCenterRadius} L -3,${-outerRadius + 30} L 0,${-outerRadius + 20} L 3,${-outerRadius + 30} Z`"
                fill="#00d4ff"
                class="needle"
              />
              <circle cx="0" cy="0" :r="6" fill="#00d4ff" />
            </g>
          </g>
        </svg>
        
        <div class="speed-display">
          <div class="current-speed">
            <span class="speed-value">{{ displaySpeed.toFixed(2) }}</span>
            <span class="speed-unit">Mbps</span>
          </div>
          <div class="status-text">{{ statusText }}</div>
        </div>
      </div>
      
      <div class="results-container" v-if="testComplete">
        <div class="result-item">
          <div class="result-label">下载速度</div>
          <div class="result-value">{{ results.download.toFixed(2) }}</div>
          <div class="result-unit">Mbps</div>
        </div>
        <div class="result-divider"></div>
        <div class="result-item">
          <div class="result-label">上传速度</div>
          <div class="result-value">{{ results.upload.toFixed(2) }}</div>
          <div class="result-unit">Mbps</div>
        </div>
        <div class="result-divider"></div>
        <div class="result-item">
          <div class="result-label">延迟</div>
          <div class="result-value">{{ results.ping.toFixed(0) }}</div>
          <div class="result-unit">ms</div>
        </div>
      </div>
      
      <button
        class="start-btn"
        :class="{ disabled: isTesting }"
        :disabled="isTesting"
        @click="startSpeedTest"
      >
        {{ isTesting ? '测速中...' : '开始测速' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const maxSpeed = 1000
const viewBoxWidth = 500
const viewBoxHeight = 280
const centerX = viewBoxWidth / 2
const centerY = viewBoxHeight - 20
const outerRadius = 200
const innerRadius = 160
const needleCenterRadius = 8

const isTesting = ref(false)
const testComplete = ref(false)
const currentSpeed = ref(0)
const displaySpeed = ref(0)
const needleAngle = ref(-90)
const statusText = ref('准备就绪')

const results = ref({
  download: 0,
  upload: 0,
  ping: 0
})

let animationFrame = null
let jitterInterval = null
let needleTarget = 0
let needleCurrent = -90

const scaleArcs = computed(() => {
  const arcs = []
  const totalAngle = 180
  const segments = 10
  const anglePerSegment = totalAngle / segments
  
  for (let i = 0; i < segments; i++) {
    const startAngle = -90 + i * anglePerSegment
    const endAngle = -90 + (i + 1) * anglePerSegment
    
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180
    
    const x1 = Math.cos(startRad) * outerRadius
    const y1 = Math.sin(startRad) * outerRadius
    const x2 = Math.cos(endRad) * outerRadius
    const y2 = Math.sin(endRad) * outerRadius
    
    const x3 = Math.cos(endRad) * innerRadius
    const y3 = Math.sin(endRad) * innerRadius
    const x4 = Math.cos(startRad) * innerRadius
    const y4 = Math.sin(startRad) * innerRadius
    
    const largeArc = anglePerSegment > 180 ? 1 : 0
    
    const path = `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`
    
    const progress = i / segments
    const color = progress < 0.5 
      ? `hsl(${120 - progress * 120}, 70%, 45%)`
      : `hsl(${60 - (progress - 0.5) * 120}, 70%, 45%)`
    
    arcs.push({ path, color })
  }
  
  return arcs
})

const scaleTicks = computed(() => {
  const ticks = []
  const totalTicks = 100
  const majorTickInterval = 10
  
  for (let i = 0; i <= totalTicks; i++) {
    const progress = i / totalTicks
    const angle = -90 + progress * 180
    const rad = (angle * Math.PI) / 180
    
    const isMajor = i % majorTickInterval === 0
    const tickLength = isMajor ? 15 : 8
    const labelOffset = isMajor ? 25 : 0
    
    const innerX = Math.cos(rad) * (outerRadius - tickLength)
    const innerY = Math.sin(rad) * (outerRadius - tickLength)
    const outerX = Math.cos(rad) * outerRadius
    const outerY = Math.sin(rad) * outerRadius
    
    const labelX = Math.cos(rad) * (outerRadius + labelOffset)
    const labelY = Math.sin(rad) * (outerRadius + labelOffset)
    
    const color = isMajor ? '#8892a6' : '#4a5568'
    const value = isMajor ? Math.round(progress * maxSpeed) : null
    
    ticks.push({
      innerX, innerY, outerX, outerY,
      labelX, labelY,
      color, isMajor, value
    })
  }
  
  return ticks
})

const speedToAngle = (speed) => {
  const normalized = Math.min(Math.max(speed / maxSpeed, 0), 1)
  return -90 + normalized * 180
}

const animateValue = (from, to, duration, onUpdate, onComplete) => {
  const startTime = performance.now()
  
  const animate = (currentTime) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    const easeOutCubic = 1 - Math.pow(1 - progress, 3)
    const value = from + (to - from) * easeOutCubic
    
    onUpdate(value)
    
    if (progress < 1) {
      animationFrame = requestAnimationFrame(animate)
    } else if (onComplete) {
      onComplete()
    }
  }
  
  animationFrame = requestAnimationFrame(animate)
}

const startJitter = (baseValue, intensity = 15) => {
  stopJitter()
  jitterInterval = setInterval(() => {
    const jitterAmount = (Math.random() - 0.5) * intensity
    const jitteredValue = baseValue + jitterAmount
    displaySpeed.value = Math.max(0, Math.min(maxSpeed, jitteredValue))
    needleAngle.value = speedToAngle(displaySpeed.value)
  }, 50)
}

const stopJitter = () => {
  if (jitterInterval) {
    clearInterval(jitterInterval)
    jitterInterval = null
  }
}

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const generateRandomSpeed = (min, max) => {
  return min + Math.random() * (max - min)
}

const startSpeedTest = async () => {
  if (isTesting.value) return
  
  isTesting.value = true
  testComplete.value = false
  currentSpeed.value = 0
  displaySpeed.value = 0
  needleAngle.value = -90
  needleCurrent = -90
  
  statusText.value = '测试延迟...'
  await delay(500)
  
  const pingValue = generateRandomSpeed(10, 50)
  results.value.ping = pingValue
  
  statusText.value = '测试下载速度...'
  await delay(300)
  
  const downloadTarget = generateRandomSpeed(200, 800)
  needleTarget = speedToAngle(downloadTarget)
  
  startJitter(0, 30)
  await delay(200)
  
  const downloadPhase1 = downloadTarget * 0.7
  animateValue(0, downloadPhase1, 1500, (val) => {
    currentSpeed.value = val
    stopJitter()
    startJitter(val, 20)
  })
  
  await delay(1500)
  
  stopJitter()
  startJitter(downloadPhase1, 10)
  animateValue(downloadPhase1, downloadTarget, 2000, (val) => {
    currentSpeed.value = val
    stopJitter()
    startJitter(val, 8)
  })
  
  await delay(2000)
  
  stopJitter()
  displaySpeed.value = downloadTarget
  currentSpeed.value = downloadTarget
  needleAngle.value = speedToAngle(downloadTarget)
  results.value.download = downloadTarget
  
  await delay(1000)
  
  statusText.value = '测试上传速度...'
  await delay(300)
  
  const uploadTarget = generateRandomSpeed(100, 500)
  needleTarget = speedToAngle(uploadTarget)
  
  const currentVal = downloadTarget
  startJitter(currentVal, 15)
  await delay(200)
  
  const uploadPhase1 = uploadTarget + (currentVal - uploadTarget) * 0.7
  animateValue(currentVal, uploadPhase1, 1500, (val) => {
    currentSpeed.value = val
    stopJitter()
    startJitter(val, 15)
  })
  
  await delay(1500)
  
  stopJitter()
  startJitter(uploadPhase1, 8)
  animateValue(uploadPhase1, uploadTarget, 2000, (val) => {
    currentSpeed.value = val
    stopJitter()
    startJitter(val, 5)
  })
  
  await delay(2000)
  
  stopJitter()
  displaySpeed.value = uploadTarget
  currentSpeed.value = uploadTarget
  needleAngle.value = speedToAngle(uploadTarget)
  results.value.upload = uploadTarget
  
  await delay(500)
  statusText.value = '测试完成'
  testComplete.value = true
  isTesting.value = false
}

onUnmounted(() => {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame)
  }
  stopJitter()
})
</script>

<style scoped>
.speed-test-container {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 30px;
  background: linear-gradient(90deg, #00d4ff, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
}

.gauge-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.gauge-container {
  position: relative;
  width: 100%;
  max-width: 500px;
  margin-bottom: 20px;
}

.gauge-svg {
  width: 100%;
  height: auto;
  display: block;
}

.scale-arc {
  transition: opacity 0.3s ease;
}

.scale-arc:hover {
  opacity: 0.8;
}

.needle-group {
  transform-origin: center;
  transition: transform 0.05s linear;
}

.needle {
  filter: drop-shadow(0 0 8px rgba(0, 212, 255, 0.6));
}

.speed-display {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
}

.current-speed {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
}

.speed-value {
  font-size: 3.5rem;
  font-weight: 700;
  color: #00d4ff;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
}

.speed-unit {
  font-size: 1.2rem;
  color: #8892a6;
  font-weight: 500;
}

.status-text {
  font-size: 1rem;
  color: #a0aec0;
  margin-top: 8px;
  font-weight: 400;
}

.results-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0;
  margin: 20px 0;
  padding: 20px;
  background: rgba(30, 58, 95, 0.3);
  border-radius: 16px;
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.result-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 30px;
}

.result-label {
  font-size: 0.85rem;
  color: #8892a6;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.result-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #00d4ff;
  font-variant-numeric: tabular-nums;
}

.result-unit {
  font-size: 0.8rem;
  color: #8892a6;
  margin-top: 4px;
}

.result-divider {
  width: 1px;
  height: 60px;
  background: linear-gradient(180deg, transparent, rgba(0, 212, 255, 0.3), transparent);
}

.start-btn {
  padding: 14px 48px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #00d4ff, #7c3aed);
  border: none;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 212, 255, 0.4);
  margin-top: 20px;
}

.start-btn:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(0, 212, 255, 0.5);
}

.start-btn:active:not(.disabled) {
  transform: translateY(0);
}

.start-btn.disabled {
  background: linear-gradient(135deg, #4a5568, #2d3748);
  cursor: not-allowed;
  box-shadow: none;
  opacity: 0.7;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.disabled {
  animation: pulse 1.5s ease-in-out infinite;
}
</style>
