<template>
  <div class="speed-test-container">
    <h1 class="title">WiFi 测速仪表盘</h1>
    
    <div class="gauge-wrapper">
      <div class="gauge-container">
        <svg viewBox="0 0 500 280" class="gauge-svg">
          <g transform="translate(250, 260)">
            <path
              v-for="(arc, index) in scaleArcs"
              :key="index"
              :d="arc.path"
              :fill="arc.color"
              class="scale-arc"
            />
            
            <g v-for="(tick, index) in scaleTicks" :key="'tick-' + index">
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
              >{{ tick.value }}</text>
            </g>
            
            <g class="needle-group" :style="needleStyle">
              <circle cx="0" cy="0" r="12" fill="#1e3a5f" stroke="#00d4ff" stroke-width="2" />
              <path
                d="M 0,-8 L -3,170 L 0,180 L 3,170 Z"
                fill="#00d4ff"
                class="needle"
              />
              <circle cx="0" cy="0" r="6" fill="#00d4ff" />
            </g>
          </g>
        </svg>
        
        <div class="speed-display">
          <div class="current-speed">
            <span class="speed-value">{{ displaySpeedValue }}</span>
            <span class="speed-unit">Mbps</span>
          </div>
          <div class="status-text">{{ statusText }}</div>
        </div>
      </div>
      
      <div class="results-container" v-if="testComplete">
        <div class="result-item">
          <div class="result-label">下载速度</div>
          <div class="result-value">{{ downloadResult }}</div>
          <div class="result-unit">Mbps</div>
        </div>
        <div class="result-divider"></div>
        <div class="result-item">
          <div class="result-label">上传速度</div>
          <div class="result-value">{{ uploadResult }}</div>
          <div class="result-unit">Mbps</div>
        </div>
        <div class="result-divider"></div>
        <div class="result-item">
          <div class="result-label">延迟</div>
          <div class="result-value">{{ pingResult }}</div>
          <div class="result-unit">ms</div>
        </div>
      </div>
      
      <button
        class="start-btn"
        :class="{ disabled: isTesting }"
        :disabled="isTesting"
        @click="startSpeedTest"
      >{{ buttonText }}</button>
    </div>
  </div>
</template>

<script>
import { ref, computed, onUnmounted, defineComponent } from 'vue'

const maxSpeed = 1000
const outerRadius = 200
const innerRadius = 160

export default defineComponent({
  name: 'SpeedTestApp',
  setup() {
    const isTesting = ref(false)
    const testComplete = ref(false)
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
    let currentBaseSpeed = 0
    let jitterIntensity = 0
    let isJitterActive = false

    const needleStyle = computed(() => {
      return { transform: 'rotate(' + needleAngle.value + 'deg)' }
    })

    const displaySpeedValue = computed(() => {
      return displaySpeed.value.toFixed(2)
    })

    const buttonText = computed(() => {
      return isTesting.value ? '测速中...' : '开始测速'
    })

    const downloadResult = computed(() => {
      return results.value.download.toFixed(2)
    })

    const uploadResult = computed(() => {
      return results.value.upload.toFixed(2)
    })

    const pingResult = computed(() => {
      return results.value.ping.toFixed(0)
    })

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

        const path = 'M ' + x1 + ' ' + y1 + ' A ' + outerRadius + ' ' + outerRadius + ' 0 ' + largeArc + ' 1 ' + x2 + ' ' + y2 + ' L ' + x3 + ' ' + y3 + ' A ' + innerRadius + ' ' + innerRadius + ' 0 ' + largeArc + ' 0 ' + x4 + ' ' + y4 + ' Z'

        const progress = i / segments
        let color
        if (progress < 0.5) {
          color = 'hsl(' + (120 - progress * 120) + ', 70%, 45%)'
        } else {
          color = 'hsl(' + (60 - (progress - 0.5) * 120) + ', 70%, 45%)'
        }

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

    const updateDisplay = (speed) => {
      displaySpeed.value = speed
      needleAngle.value = speedToAngle(speed)
    }

    const startJitter = (intensity) => {
      stopJitter()
      jitterIntensity = intensity
      isJitterActive = true

      jitterInterval = setInterval(() => {
        if (!isJitterActive) return
        const jitterAmount = (Math.random() - 0.5) * jitterIntensity
        const jitteredSpeed = currentBaseSpeed + jitterAmount
        updateDisplay(Math.max(0, Math.min(maxSpeed, jitteredSpeed)))
      }, 50)
    }

    const stopJitter = () => {
      isJitterActive = false
      if (jitterInterval) {
        clearInterval(jitterInterval)
        jitterInterval = null
      }
    }

    const animateSpeed = (from, to, duration, jitterDuring) => {
      return new Promise((resolve) => {
        const startTime = performance.now()
        currentBaseSpeed = from
        updateDisplay(from)

        if (jitterDuring) {
          startJitter(Math.min(30, Math.abs(to - from) * 0.05))
        }

        const animate = (currentTime) => {
          const elapsed = currentTime - startTime
          const progress = Math.min(elapsed / duration, 1)

          const easeOutCubic = 1 - Math.pow(1 - progress, 3)
          currentBaseSpeed = from + (to - from) * easeOutCubic

          if (!isJitterActive || !jitterDuring) {
            updateDisplay(currentBaseSpeed)
          }

          if (jitterDuring && progress > 0.3 && jitterIntensity > 5) {
            jitterIntensity = Math.max(5, jitterIntensity * 0.99)
          }

          if (progress < 1) {
            animationFrame = requestAnimationFrame(animate)
          } else {
            currentBaseSpeed = to
            if (jitterDuring) {
              startJitter(8)
            } else {
              updateDisplay(to)
            }
            resolve()
          }
        }

        animationFrame = requestAnimationFrame(animate)
      })
    }

    const animateSpeedWithShake = (from, to, duration) => {
      return new Promise((resolve) => {
        const startTime = performance.now()
        const shakeDuration = duration * 0.3
        const mainDuration = duration - shakeDuration

        currentBaseSpeed = from
        updateDisplay(from)
        startJitter(25)

        const animate = (currentTime) => {
          const elapsed = currentTime - startTime

          if (elapsed < shakeDuration) {
            const progress = elapsed / shakeDuration
            const currentFromShake = from + (to - from) * progress * 0.3
            currentBaseSpeed = currentFromShake

            if (!isJitterActive) {
              updateDisplay(currentFromShake)
            }

            animationFrame = requestAnimationFrame(animate)
          } else {
            const mainElapsed = elapsed - shakeDuration
            const mainProgress = Math.min(mainElapsed / mainDuration, 1)

            const easeOutCubic = 1 - Math.pow(1 - mainProgress, 3)
            const startFrom = from + (to - from) * 0.3
            currentBaseSpeed = startFrom + (to - startFrom) * easeOutCubic

            if (mainProgress > 0.5) {
              jitterIntensity = Math.max(5, jitterIntensity * 0.98)
            }

            if (!isJitterActive) {
              updateDisplay(currentBaseSpeed)
            }

            if (mainProgress < 1) {
              animationFrame = requestAnimationFrame(animate)
            } else {
              currentBaseSpeed = to
              startJitter(5)
              updateDisplay(to)
              resolve()
            }
          }
        }

        animationFrame = requestAnimationFrame(animate)
      })
    }

    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

    const generateRandomSpeed = (min, max) => {
      return min + Math.random() * (max - min)
    }

    const resetToZero = async () => {
      stopJitter()
      await animateSpeed(currentBaseSpeed, 0, 800, false)
      await delay(200)
    }

    const startSpeedTest = async () => {
      if (isTesting.value) return

      isTesting.value = true
      testComplete.value = false
      stopJitter()

      currentBaseSpeed = 0
      updateDisplay(0)

      statusText.value = '测试延迟...'
      await delay(500)

      const pingValue = generateRandomSpeed(10, 50)
      results.value.ping = pingValue

      await delay(300)

      statusText.value = '测试下载速度...'
      await delay(300)

      const downloadTarget = generateRandomSpeed(200, 800)

      await animateSpeedWithShake(0, downloadTarget, 2500)

      await delay(1500)

      results.value.download = downloadTarget

      await resetToZero()

      statusText.value = '测试上传速度...'
      await delay(300)

      const uploadTarget = generateRandomSpeed(100, 500)

      await animateSpeedWithShake(0, uploadTarget, 2500)

      await delay(1500)

      results.value.upload = uploadTarget

      stopJitter()
      updateDisplay(uploadTarget)

      await delay(300)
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

    return {
      isTesting,
      testComplete,
      statusText,
      results,
      scaleArcs,
      scaleTicks,
      needleStyle,
      displaySpeedValue,
      buttonText,
      downloadResult,
      uploadResult,
      pingResult,
      startSpeedTest
    }
  }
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
  transition: none;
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
