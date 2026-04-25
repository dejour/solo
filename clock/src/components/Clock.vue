<template>
  <div class="clock-wrapper" ref="wrapperRef">
    <div 
      class="clock" 
      :style="{ transform: `scale(${scale})` }"
    >
      <!-- 钟框 -->
      <div class="clock-frame"></div>
      
      <!-- 钟面 -->
      <div class="clock-face">
        <!-- 刻度容器 -->
        <div class="ticks-container">
          <div 
            v-for="(tick, index) in 60" 
            :key="index"
            class="tick-wrapper"
            :style="{
              transform: `rotate(${index * 6}deg)`,
            }"
          >
            <div 
              :class="['tick', { 'major': index % 5 === 0 }]"
            ></div>
          </div>
        </div>
        
        <!-- 数字容器 - 12个小时数字 -->
        <div class="numbers-container">
          <div 
            v-for="(num, index) in 12" 
            :key="index"
            class="number-wrapper"
          >
            <div 
              :class="['hour-number', { 'main-number': index === 0 || index === 3 || index === 6 || index === 9 }]"
              :style="getNumberStyle(index)"
            >
              {{ index === 0 ? 12 : index }}
            </div>
          </div>
        </div>
        
        <!-- 中心点装饰 -->
        <div class="center-dot"></div>
        
        <!-- 时针 -->
        <div 
          class="clock-hand hour-hand" 
          :style="{
            transform: `rotate(${hourAngle}deg) translateX(-50%)`,
            transformOrigin: '50% 90%'
          }"
        >
          <div class="hand-shape hour-shape"></div>
        </div>
        
        <!-- 分针 -->
        <div 
          class="clock-hand minute-hand" 
          :style="{
            transform: `rotate(${minuteAngle}deg) translateX(-50%)`,
            transformOrigin: '50% 90%'
          }"
        >
          <div class="hand-shape minute-shape"></div>
        </div>
        
        <!-- 秒针 -->
        <div 
          class="clock-hand second-hand" 
          :style="{
            transform: `rotate(${secondAngle}deg) translateX(-50%)`,
            transformOrigin: '50% 85%'
          }"
        >
          <div class="hand-shape second-shape"></div>
          <div class="second-counterweight"></div>
        </div>
        
        <!-- 中心盖 -->
        <div class="center-cap"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const wrapperRef = ref(null)
const scale = ref(1)
const now = ref(new Date())

let animationFrameId = null
let lastSecond = -1
let secondAngleValue = ref(0)

const secondAngle = computed(() => {
  return secondAngleValue.value
})

const minuteAngle = computed(() => {
  const minutes = now.value.getMinutes()
  const seconds = now.value.getSeconds()
  const milliseconds = now.value.getMilliseconds()
  return minutes * 6 + seconds * 0.1 + milliseconds * 0.0001
})

const hourAngle = computed(() => {
  const hours = now.value.getHours() % 12
  const minutes = now.value.getMinutes()
  const seconds = now.value.getSeconds()
  const milliseconds = now.value.getMilliseconds()
  return hours * 30 + minutes * 0.5 + seconds * 0.5 / 60 + milliseconds * 0.5 / 60000
})

const updateScale = () => {
  if (!wrapperRef.value) return
  
  const wrapperWidth = wrapperRef.value.clientWidth
  const wrapperHeight = wrapperRef.value.clientHeight
  
  const baseSize = 500
  
  const widthScale = (wrapperWidth - 100) / baseSize
  const heightScale = (wrapperHeight - 100) / baseSize
  
  scale.value = Math.min(widthScale, heightScale, 1.5)
  if (scale.value < 0.3) scale.value = 0.3
}

const getNumberStyle = (index) => {
  const angle = index * 30
  const radius = 185
  const radian = (angle - 90) * Math.PI / 180
  const x = Math.cos(radian) * radius
  const y = Math.sin(radian) * radius
  return {
    transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
  }
}

const updateTime = () => {
  const currentNow = new Date()
  now.value = currentNow
  const currentSecond = currentNow.getSeconds()
  
  if (lastSecond !== -1 && currentSecond !== lastSecond) {
    secondAngleValue.value += 6
    
    if (secondAngleValue.value > 36000) {
      secondAngleValue.value = secondAngleValue.value % 360
    }
  }
  
  lastSecond = currentSecond
  animationFrameId = requestAnimationFrame(updateTime)
}

onMounted(() => {
  const initialNow = new Date()
  now.value = initialNow
  lastSecond = initialNow.getSeconds()
  secondAngleValue.value = lastSecond * 6
  
  updateScale()
  window.addEventListener('resize', updateScale)
  
  animationFrameId = requestAnimationFrame(updateTime)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateScale)
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
})
</script>

<style scoped>
.clock-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.clock {
  width: 500px;
  height: 500px;
  position: relative;
  flex-shrink: 0;
  will-change: transform;
}

/* 钟框 */
.clock-frame {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(145deg, #8B4513, #654321, #8B4513);
  box-shadow: 
    0 0 0 8px #A0522D,
    0 0 0 16px #8B4513,
    0 0 0 24px #654321,
    inset 0 0 30px rgba(0, 0, 0, 0.5),
    0 20px 60px rgba(0, 0, 0, 0.6),
    0 10px 30px rgba(0, 0, 0, 0.4);
  z-index: 1;
}

/* 钟面 */
.clock-face {
  position: absolute;
  width: 90%;
  height: 90%;
  top: 5%;
  left: 5%;
  border-radius: 50%;
  background: radial-gradient(ellipse at 30% 30%, #FFF8DC, #F5DEB3, #DEB887);
  box-shadow: 
    inset 0 0 50px rgba(139, 69, 19, 0.3),
    inset 0 0 20px rgba(0, 0, 0, 0.1);
  z-index: 2;
  overflow: hidden;
}

/* ========== 刻度系统 ========== */

.ticks-container {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

.tick-wrapper {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  transform-origin: center center;
}

.tick {
  position: absolute;
  width: 2px;
  height: 10px;
  background: #654321;
  left: 50%;
  top: 8px;
  transform: translateX(-50%);
}

.tick.major {
  width: 4px;
  height: 24px;
  background: #3D2314;
  top: 4px;
}

/* ========== 数字系统 ========== */

.numbers-container {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

.number-wrapper {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

.hour-number {
  position: absolute;
  font-family: 'Georgia', serif;
  font-weight: bold;
  color: #3D2314;
  text-align: center;
  left: 50%;
  top: 50%;
  font-size: 26px;
  line-height: 26px;
  width: 40px;
  height: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.main-number {
  font-size: 34px;
  line-height: 34px;
  width: 50px;
  height: 40px;
  color: #2D1810;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
  font-weight: bolder;
}

/* ========== 中心点装饰 ========== */

.center-dot {
  position: absolute;
  width: 30px;
  height: 30px;
  background: radial-gradient(circle at 40% 40%, #8B4513, #654321);
  border-radius: 50%;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 3;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
}

/* ========== 指针系统 ========== */

.clock-hand {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 4;
}

/* 时针 */
.hour-hand {
  z-index: 4;
}

.hour-shape {
  position: absolute;
  width: 12px;
  height: 130px;
  background: linear-gradient(to bottom, #4A2C17, #3D2314, #2D1810);
  border-radius: 6px 6px 3px 3px;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  box-shadow: 
    2px 0 4px rgba(0, 0, 0, 0.3),
    inset 1px 0 2px rgba(255, 255, 255, 0.1);
  transform-origin: center bottom;
}

/* 分针 */
.minute-hand {
  z-index: 5;
}

.minute-shape {
  position: absolute;
  width: 8px;
  height: 170px;
  background: linear-gradient(to bottom, #5D3A1E, #4A2C17, #3D2314);
  border-radius: 4px 4px 2px 2px;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  box-shadow: 
    2px 0 4px rgba(0, 0, 0, 0.25),
    inset 1px 0 2px rgba(255, 255, 255, 0.15);
  transform-origin: center bottom;
}

/* 秒针 */
.second-hand {
  z-index: 6;
  transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}

.second-shape {
  position: absolute;
  width: 3px;
  height: 190px;
  background: linear-gradient(to bottom, #DC143C, #B22222, #8B0000);
  border-radius: 2px 2px 1px 1px;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  box-shadow: 1px 0 3px rgba(0, 0, 0, 0.2);
  transform-origin: center bottom;
}

/* 秒针平衡锤 */
.second-counterweight {
  position: absolute;
  width: 16px;
  height: 16px;
  background: radial-gradient(circle at 40% 40%, #DC143C, #8B0000);
  border-radius: 50%;
  left: 50%;
  top: 55%;
  transform: translateX(-50%);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
}

/* ========== 中心盖 ========== */

.center-cap {
  position: absolute;
  width: 20px;
  height: 20px;
  background: radial-gradient(circle at 40% 40%, #FFD700, #DAA520, #B8860B);
  border-radius: 50%;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 7;
  box-shadow: 
    0 2px 8px rgba(0, 0, 0, 0.4),
    inset 0 1px 3px rgba(255, 255, 255, 0.5);
}
</style>