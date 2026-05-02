<template>
  <div class="dice-container" :class="{ 'is-rolling': isRolling }">
    <div class="dice-cube" :style="cubeStyle">
      <div class="face face-1">
        <span class="dot dot-center"></span>
      </div>
      <div class="face face-2">
        <span class="dot dot-top-right"></span>
        <span class="dot dot-bottom-left"></span>
      </div>
      <div class="face face-3">
        <span class="dot dot-center"></span>
        <span class="dot dot-top-right"></span>
        <span class="dot dot-bottom-left"></span>
      </div>
      <div class="face face-4">
        <span class="dot dot-top-left"></span>
        <span class="dot dot-top-right"></span>
        <span class="dot dot-bottom-left"></span>
        <span class="dot dot-bottom-right"></span>
      </div>
      <div class="face face-5">
        <span class="dot dot-center"></span>
        <span class="dot dot-top-left"></span>
        <span class="dot dot-top-right"></span>
        <span class="dot dot-bottom-left"></span>
        <span class="dot dot-bottom-right"></span>
      </div>
      <div class="face face-6">
        <span class="dot dot-top-left"></span>
        <span class="dot dot-top-right"></span>
        <span class="dot dot-middle-left"></span>
        <span class="dot dot-middle-right"></span>
        <span class="dot dot-bottom-left"></span>
        <span class="dot dot-bottom-right"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    default: 1,
    validator: (v) => v >= 1 && v <= 6
  },
  isRolling: {
    type: Boolean,
    default: false
  },
  rollingValue: {
    type: Number,
    default: 1
  }
})

const getRotation = (value) => {
  const rotations = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: 90 },
    3: { x: 90, y: 0 },
    4: { x: -90, y: 0 },
    5: { x: 0, y: -90 },
    6: { x: 180, y: 0 }
  }
  return rotations[value] || rotations[1]
}

const currentValue = computed(() => {
  return props.isRolling ? props.rollingValue : props.value
})

const cubeStyle = computed(() => {
  const rot = getRotation(currentValue.value)
  if (props.isRolling) {
    return {
      transform: `rotateX(${rot.x + Math.random() * 360}deg) rotateY(${rot.y + Math.random() * 360}deg)`
    }
  }
  return {
    transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
    transition: 'transform 0.6s ease-out'
  }
})
</script>

<style scoped>
.dice-container {
  width: 100px;
  height: 100px;
  perspective: 600px;
  margin: 20px;
}

.dice-cube {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
}

.face {
  position: absolute;
  width: 100px;
  height: 100px;
  background: linear-gradient(145deg, #ffffff, #e6e6e6);
  border: 2px solid #333;
  border-radius: 15px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.1);
  backface-visibility: hidden;
}

.dot {
  position: absolute;
  width: 16px;
  height: 16px;
  background: radial-gradient(circle at 30% 30%, #444, #000);
  border-radius: 50%;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
}

.dot-center { top: 50%; left: 50%; transform: translate(-50%, -50%); }
.dot-top-left { top: 20%; left: 20%; }
.dot-top-right { top: 20%; right: 20%; }
.dot-middle-left { top: 50%; left: 20%; transform: translateY(-50%); }
.dot-middle-right { top: 50%; right: 20%; transform: translateY(-50%); }
.dot-bottom-left { bottom: 20%; left: 20%; }
.dot-bottom-right { bottom: 20%; right: 20%; }

/* 骰子面的3D位置 */
.face-1 { transform: translateZ(50px); }
.face-6 { transform: rotateX(180deg) translateZ(50px); }
.face-3 { transform: rotateX(-90deg) translateZ(50px); }
.face-4 { transform: rotateX(90deg) translateZ(50px); }
.face-2 { transform: rotateY(-90deg) translateZ(50px); }
.face-5 { transform: rotateY(90deg) translateZ(50px); }

/* 滚动动画 */
.dice-container.is-rolling .dice-cube {
  animation: roll 0.15s linear infinite;
}

@keyframes roll {
  0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
  100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(360deg); }
}

/* 弹跳效果 */
.dice-container.is-rolling {
  animation: bounce 0.3s ease-in-out infinite alternate;
}

@keyframes bounce {
  0% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-10px) scale(1.05); }
  100% { transform: translateY(0) scale(1); }
}

/* 停止时的缓冲效果 */
.dice-cube {
  transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}
</style>
