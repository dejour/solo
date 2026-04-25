<template>
  <div class="unboxing-container">
    <div class="box-wrapper" :class="{ 'opening': isOpening, 'opened': isOpened, 'resetting': isResetting }">
      <div class="box">
        <!-- 盒子底部 -->
        <div class="box-bottom"></div>
        
        <!-- 四个侧面 -->
        <div class="box-side box-front"></div>
        <div class="box-side box-back"></div>
        <div class="box-side box-left"></div>
        <div class="box-side box-right"></div>
        
        <!-- 四个侧面挡板 -->
        <div class="box-flap flap-front"></div>
        <div class="box-flap flap-back"></div>
        <div class="box-flap flap-left"></div>
        <div class="box-flap flap-right"></div>
        
        <!-- 顶部盒盖（带铰链） -->
        <div class="box-top-wrapper">
          <div class="box-top">
            <div class="box-top-flap"></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 控制按钮 -->
    <div class="controls">
      <button 
        class="btn btn-open" 
        @click="openBox" 
        :disabled="isOpening || isOpened"
        :class="{ 'hidden': isOpened }"
      >
        Open
      </button>
      <button 
        class="btn btn-reset" 
        @click="resetBox" 
        :disabled="isResetting || !isOpened"
        :class="{ 'hidden': !isOpened }"
      >
        Reset
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const isOpening = ref(false)
const isOpened = ref(false)
const isResetting = ref(false)

const openBox = () => {
  if (isOpening.value || isOpened.value) return
  
  isOpening.value = true
  
  // 盒盖动画完成后，展开侧面挡板
  setTimeout(() => {
    isOpening.value = false
    isOpened.value = true
  }, 2000)
}

const resetBox = () => {
  if (isResetting.value || !isOpened.value) return
  
  isResetting.value = true
  isOpened.value = false
  
  // 重置动画完成后
  setTimeout(() => {
    isResetting.value = false
  }, 2000)
}
</script>

<style scoped>
.unboxing-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.box-wrapper {
  perspective: 1500px;
  margin-bottom: 60px;
}

.box {
  width: 200px;
  height: 200px;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.5s ease;
}

/* 盒子底部 */
.box-bottom {
  position: absolute;
  width: 200px;
  height: 200px;
  background-color: #d4c4a8;
  border: 1px solid #b8a888;
  transform: translateZ(-100px);
}

/* 四个侧面 */
.box-side {
  position: absolute;
  background-color: #e6d9c3;
  border: 1px solid #c4b498;
  transition: all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.box-front {
  width: 200px;
  height: 200px;
  transform: translateZ(100px);
}

.box-back {
  width: 200px;
  height: 200px;
  transform: rotateY(180deg) translateZ(100px);
}

.box-left {
  width: 200px;
  height: 200px;
  transform: rotateY(-90deg) translateZ(100px);
}

.box-right {
  width: 200px;
  height: 200px;
  transform: rotateY(90deg) translateZ(100px);
}

/* 四个侧面挡板 */
.box-flap {
  position: absolute;
  background-color: #d4c4a8;
  border: 1px solid #c4b498;
  transition: all 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  transform-origin: bottom center;
}

.flap-front {
  width: 180px;
  height: 80px;
  top: 20px;
  left: 10px;
  transform: translateZ(100px) rotateX(0deg);
  z-index: 10;
}

.flap-back {
  width: 180px;
  height: 80px;
  top: 20px;
  left: 10px;
  transform: rotateY(180deg) translateZ(100px) rotateX(0deg);
  z-index: 10;
}

.flap-left {
  width: 180px;
  height: 80px;
  top: 20px;
  left: 10px;
  transform: rotateY(-90deg) translateZ(100px) rotateX(0deg);
  z-index: 10;
}

.flap-right {
  width: 180px;
  height: 80px;
  top: 20px;
  left: 10px;
  transform: rotateY(90deg) translateZ(100px) rotateX(0deg);
  z-index: 10;
}

/* 顶部盒盖 */
.box-top-wrapper {
  position: absolute;
  width: 200px;
  height: 200px;
  transform-origin: top center;
  transition: transform 1.2s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  z-index: 20;
}

.box-top {
  position: absolute;
  width: 200px;
  height: 200px;
  background-color: #e6d9c3;
  border: 1px solid #c4b498;
  transform: rotateX(90deg) translateZ(100px);
  transform-origin: bottom center;
}

.box-top-flap {
  position: absolute;
  width: 180px;
  height: 80px;
  bottom: 0;
  left: 10px;
  background-color: #d4c4a8;
  border: 1px solid #c4b498;
  transform-origin: top center;
  transform: rotateX(0deg);
  transition: transform 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  transition-delay: 0.3s;
}

/* 动画状态 */
.opening .box-top-wrapper {
  transform: rotateX(-180deg) translateY(-200px);
}

.opening .box-top-flap {
  transform: rotateX(-90deg);
}

.opened .flap-front {
  transform: translateZ(100px) rotateX(-90deg);
}

.opened .flap-back {
  transform: rotateY(180deg) translateZ(100px) rotateX(-90deg);
}

.opened .flap-left {
  transform: rotateY(-90deg) translateZ(100px) rotateX(-90deg);
}

.opened .flap-right {
  transform: rotateY(90deg) translateZ(100px) rotateX(-90deg);
}

.resetting .box-top-wrapper {
  transform: rotateX(0deg) translateY(0);
}

.resetting .box-top-flap {
  transform: rotateX(0deg);
  transition-delay: 0s;
}

/* 控制按钮 */
.controls {
  display: flex;
  gap: 20px;
}

.btn {
  padding: 12px 36px;
  font-size: 1rem;
  font-weight: 300;
  letter-spacing: 2px;
  text-transform: uppercase;
  border: 2px solid #8b7355;
  background-color: transparent;
  color: #8b7355;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.btn:hover:not(:disabled) {
  background-color: #8b7355;
  color: #f5f0e8;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn.hidden {
  display: none;
}
</style>
