<template>
  <div class="unboxing-container">
    <div class="scene">
      <div class="box" :class="{ 'opening': isOpening, 'opened': isOpened, 'resetting': isResetting }">
        <div class="box-face box-bottom"></div>
        <div class="box-face box-front">
          <div class="box-inner-flap flap-front-inner"></div>
        </div>
        <div class="box-face box-back">
          <div class="box-inner-flap flap-back-inner"></div>
        </div>
        <div class="box-face box-left">
          <div class="box-inner-flap flap-left-inner"></div>
        </div>
        <div class="box-face box-right">
          <div class="box-inner-flap flap-right-inner"></div>
        </div>
        <div class="box-top-lid">
          <div class="box-face box-top"></div>
          <div class="box-top-flap"></div>
        </div>
      </div>
    </div>
    <div class="controls">
      <button class="btn btn-open" @click="openBox" :disabled="isOpening || isOpened" :class="{ 'hidden': isOpened }">
        Open
      </button>
      <button class="btn btn-reset" @click="resetBox" :disabled="isResetting || !isOpened" :class="{ 'hidden': !isOpened }">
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
  }, 1800)
}

const resetBox = () => {
  if (isResetting.value || !isOpened.value) return
  isResetting.value = true
  isOpened.value = false
  setTimeout(() => {
    isResetting.value = false
  }, 1800)
}
</script>

<style scoped>
.unboxing-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.scene {
  perspective: 1200px;
  perspective-origin: 50% 50%;
  margin-bottom: 80px;
}

.box {
  width: 200px;
  height: 180px;
  position: relative;
  transform-style: preserve-3d;
  transform: rotateX(-20deg) rotateY(-30deg);
  transition: transform 0.5s ease;
}

.box-face {
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(145deg, #e8dcc8 0%, #d4c4a8 50%, #c9b99c 100%);
  border: 1px solid #b8a888;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.05);
}

.box-top,
.box-bottom {
  width: 200px;
  height: 150px;
}

.box-front,
.box-back {
  width: 200px;
  height: 180px;
}

.box-left,
.box-right {
  width: 150px;
  height: 180px;
}

.box-bottom {
  transform: rotateX(-90deg) translateZ(90px);
  background: linear-gradient(145deg, #c9b99c 0%, #b8a888 100%);
}

.box-front {
  transform: translateZ(75px);
}

.box-back {
  transform: rotateY(180deg) translateZ(75px);
}

.box-left {
  transform: rotateY(-90deg) translateZ(100px);
}

.box-right {
  transform: rotateY(90deg) translateZ(100px);
}

.box-top-lid {
  position: absolute;
  width: 200px;
  height: 150px;
  transform-origin: 50% 100%;
  transform: rotateX(90deg) translateZ(90px);
  transition: transform 1.2s cubic-bezier(0.68, -0.2, 0.265, 1.2);
  transform-style: preserve-3d;
  z-index: 100;
}

.box-top {
  position: relative;
  transform: none;
}

.box-top-flap {
  position: absolute;
  width: 200px;
  height: 80px;
  bottom: -80px;
  left: 0;
  background: linear-gradient(145deg, #e8dcc8 0%, #d4c4a8 50%, #c9b99c 100%);
  border: 1px solid #b8a888;
  transform-origin: top center;
  transform: rotateX(-90deg);
  transition: transform 0.8s cubic-bezier(0.68, -0.2, 0.265, 1.2);
  transition-delay: 0.2s;
}

.box-inner-flap {
  position: absolute;
  width: 100%;
  height: 80px;
  top: 0;
  left: 0;
  background: linear-gradient(180deg, #d4c4a8 0%, #c9b99c 100%);
  border: 1px solid #b8a888;
  transition: transform 0.9s cubic-bezier(0.68, -0.2, 0.265, 1.2);
  transition-delay: 0.1s;
}

.flap-front-inner,
.flap-back-inner,
.flap-left-inner,
.flap-right-inner {
  transform-origin: top center;
  transform: rotateX(0deg) translateZ(1px);
}

.opening .box-top-lid {
  transform: rotateX(250deg) translateZ(90px);
  transition-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.opening .box-top-flap {
  transform: rotateX(-170deg);
  transition-delay: 0.4s;
}

.opened .flap-front-inner {
  transform: rotateX(-90deg);
  transition-delay: 0s;
}

.opened .flap-back-inner {
  transform: rotateX(-90deg);
  transition-delay: 0.05s;
}

.opened .flap-left-inner {
  transform: rotateX(-90deg);
  transition-delay: 0.1s;
}

.opened .flap-right-inner {
  transform: rotateX(-90deg);
  transition-delay: 0.15s;
}

.resetting .box-top-lid {
  transform: rotateX(90deg) translateZ(90px);
  transition-delay: 0.3s;
}

.resetting .box-top-flap {
  transform: rotateX(-90deg);
  transition-delay: 0s;
}

.resetting .flap-front-inner {
  transform: rotateX(0deg);
  transition-delay: 0s;
}

.resetting .flap-back-inner {
  transform: rotateX(0deg);
  transition-delay: 0.05s;
}

.resetting .flap-left-inner {
  transform: rotateX(0deg);
  transition-delay: 0.1s;
}

.resetting .flap-right-inner {
  transform: rotateX(0deg);
  transition-delay: 0.15s;
}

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
