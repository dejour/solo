<template>
  <div class="unboxing-container">
    <div class="scene">
      <div 
        class="box" 
        :class="{ 
          'opening': isOpening, 
          'opened': isOpened, 
          'resetting': isResetting 
        }"
      >
        <!-- 6个面：前、后、左、右、上、下 -->
        <div class="box-face box-bottom"></div>
        <div class="box-face box-front">
          <div class="box-flap flap-front"></div>
        </div>
        <div class="box-face box-back">
          <div class="box-flap flap-back"></div>
        </div>
        <div class="box-face box-left">
          <div class="box-flap flap-left"></div>
        </div>
        <div class="box-face box-right">
          <div class="box-flap flap-right"></div>
        </div>
        <!-- 顶面作为盒盖，可沿后边缘铰链翻开 -->
        <div class="box-face box-top">
          <div class="box-top-flap"></div>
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
  setTimeout(() => {
    isOpening.value = false
    isOpened.value = true
  }, 2000)
}

const resetBox = () => {
  if (isResetting.value || !isOpened.value) return
  isResetting.value = true
  isOpened.value = false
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

/* 3D场景容器 - 创建透视效果 */
.scene {
  perspective: 1200px;
  perspective-origin: 50% 50%;
  margin-bottom: 80px;
}

/* 盒子容器 - 保持3D空间 */
.box {
  width: 200px;
  height: 150px;
  position: relative;
  transform-style: preserve-3d;
  
  /* 初始旋转角度，让盒子呈现3D视角 */
  transform: rotateX(-20deg) rotateY(-30deg);
  transition: transform 0.5s ease;
}

/* 6个面的基础样式 */
.box-face {
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  
  /* 纸盒材质效果 */
  background: linear-gradient(145deg, #e8dcc8 0%, #d4c4a8 50%, #c9b99c 100%);
  border: 1px solid #b8a888;
  box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.05);
}

/* ==============================================
   6个面的尺寸和3D定位
   盒子尺寸：宽200px x 高150px x 深180px
   ============================================== */

/* 前面和后面：宽200px x 高150px */
.box-front,
.box-back {
  width: 200px;
  height: 150px;
}

/* 前面：向前移动深度的一半（180/2=90px） */
.box-front {
  transform: translateZ(90px);
}

/* 后面：先旋转180度，再向前移动 */
.box-back {
  transform: rotateY(180deg) translateZ(90px);
}

/* 左面和右面：深180px x 高150px */
.box-left,
.box-right {
  width: 180px;
  height: 150px;
}

/* 左面：先旋转-90度，再向前移动宽度的一半（200/2=100px） */
.box-left {
  transform: rotateY(-90deg) translateZ(100px);
}

/* 右面：先旋转90度，再向前移动宽度的一半 */
.box-right {
  transform: rotateY(90deg) translateZ(100px);
}

/* 顶面和底面：宽200px x 深180px */
.box-top,
.box-bottom {
  width: 200px;
  height: 180px;
}

/* 底面：先旋转-90度，再向前移动高度的一半（150/2=75px） */
.box-bottom {
  transform: rotateX(-90deg) translateZ(75px);
  background: linear-gradient(145deg, #c9b99c 0%, #b8a888 100%);
}

/* 顶面（盒盖）：先旋转90度，再向前移动高度的一半 */
.box-top {
  transform: rotateX(90deg) translateZ(75px);
  
  /* 铰链位置：后边缘（与后面连接） */
  transform-origin: 50% 100%;
  transition: transform 1.2s cubic-bezier(0.68, -0.2, 0.265, 1.2);
  transform-style: preserve-3d;
}

/* ==============================================
   盒盖的前挡板（插入盒子内部）
   ============================================== */
.box-top-flap {
  position: absolute;
  width: 200px;
  height: 70px;
  bottom: -70px;
  left: 0;
  
  background: linear-gradient(145deg, #e8dcc8 0%, #d4c4a8 50%, #c9b99c 100%);
  border: 1px solid #b8a888;
  
  /* 铰链位置：上边缘 */
  transform-origin: top center;
  transform: rotateX(-90deg);
  transition: transform 0.8s cubic-bezier(0.68, -0.2, 0.265, 1.2);
  transition-delay: 0.2s;
}

/* ==============================================
   四个侧面的挡板（可向外展开）
   ============================================== */
.box-flap {
  position: absolute;
  width: 100%;
  height: 70px;
  top: 0;
  left: 0;
  
  background: linear-gradient(180deg, #d4c4a8 0%, #c9b99c 100%);
  border: 1px solid #b8a888;
  
  /* 铰链位置：上边缘 */
  transform-origin: top center;
  transform: rotateX(0deg);
  transition: transform 0.9s cubic-bezier(0.68, -0.2, 0.265, 1.2);
  transition-delay: 0.1s;
}

/* ==============================================
   开箱动画
   ============================================== */

/* 1. 盒盖沿后边缘翻开 */
.opening .box-top,
.opened .box-top {
  /* 翻开约180度，有自然的回弹效果 */
  transform: rotateX(270deg) translateZ(75px);
  transition-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* 2. 盒盖的前挡板自然下垂 */
.opening .box-top-flap,
.opened .box-top-flap {
  transform: rotateX(-170deg);
  transition-delay: 0.4s;
}

/* 3. 四个侧面挡板同时向外展开平放 */
.opened .flap-front {
  transform: rotateX(-90deg);
  transition-delay: 0s;
}

.opened .flap-back {
  transform: rotateX(-90deg);
  transition-delay: 0.05s;
}

.opened .flap-left {
  transform: rotateX(-90deg);
  transition-delay: 0.1s;
}

.opened .flap-right {
  transform: rotateX(-90deg);
  transition-delay: 0.15s;
}

/* ==============================================
   重置动画
   ============================================== */
.resetting .box-top {
  transform: rotateX(90deg) translateZ(75px);
  transition-delay: 0.3s;
}

.resetting .box-top-flap {
  transform: rotateX(-90deg);
  transition-delay: 0s;
}

.resetting .flap-front {
  transform: rotateX(0deg);
  transition-delay: 0s;
}

.resetting .flap-back {
  transform: rotateX(0deg);
  transition-delay: 0.05s;
}

.resetting .flap-left {
  transform: rotateX(0deg);
  transition-delay: 0.1s;
}

.resetting .flap-right {
  transform: rotateX(0deg);
  transition-delay: 0.15s;
}

/* ==============================================
   控制按钮样式
   ============================================== */
.controls {
  display: flex;
  gap: 20px;
}

.btn {
  padding: 14px 40px;
  font-size: 1rem;
  font-weight: 300;
  letter-spacing: 3px;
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
