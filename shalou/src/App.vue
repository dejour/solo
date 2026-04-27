<template>
  <div class="app-container">
    <h1 class="title">3D 沙漏</h1>
    <Hourglass ref="hourglassRef" />
    <div class="controls">
      <button 
        class="control-btn" 
        :class="{ active: isRunning }"
        @click="toggleTimer"
      >
        {{ isRunning ? '暂停' : '开始' }}
      </button>
      <button 
        class="control-btn" 
        @click="flipHourglass"
      >
        翻转沙漏
      </button>
      <button 
        class="control-btn" 
        @click="resetHourglass"
      >
        重置
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Hourglass from './components/Hourglass.vue'

const hourglassRef = ref(null)
const isRunning = ref(false)

const toggleTimer = () => {
  if (hourglassRef.value) {
    if (isRunning.value) {
      hourglassRef.value.pause()
    } else {
      hourglassRef.value.start()
    }
    isRunning.value = !isRunning.value
  }
}

const flipHourglass = () => {
  if (hourglassRef.value) {
    hourglassRef.value.flip()
  }
}

const resetHourglass = () => {
  if (hourglassRef.value) {
    hourglassRef.value.reset()
    isRunning.value = false
  }
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.title {
  position: absolute;
  top: 30px;
  color: #fff;
  font-size: 2.5rem;
  text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
  z-index: 10;
}

.controls {
  position: absolute;
  bottom: 50px;
  display: flex;
  gap: 20px;
  z-index: 10;
}

.control-btn {
  padding: 12px 30px;
  font-size: 1.1rem;
  font-weight: 600;
  border: none;
  border-radius: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.control-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.control-btn:active {
  transform: translateY(0);
}

.control-btn.active {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}
</style>
