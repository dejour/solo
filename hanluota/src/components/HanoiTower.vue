<template>
  <div class="game-wrapper">
    <div class="top-bar">
      <h1 class="game-title">汉诺塔</h1>
      <div class="game-controls">
        <span class="step-counter">步数: {{ steps }}</span>
        <button class="btn-reset" @click="restart">重新开始</button>
      </div>
    </div>

    <div 
      class="play-board" 
      @mousemove="handleMouseMove" 
      @mouseup="handleMouseUp" 
      @mouseleave="handleMouseUp"
    >
      <div class="wooden-base"></div>
      
      <div class="vertical-pillar p-1"></div>
      <div class="vertical-pillar p-2"></div>
      <div class="vertical-pillar p-3"></div>

      <div class="all-disks">
        <template v-for="disk in leftPillar" :key="disk.id">
          <div
            class="game-disk"
            :class="{ 
              'can-move': isTopDisk(disk, 0),
              'hidden-disk': activeDisk?.id === disk.id
            }"
            :style="diskStyle(disk, 0)"
            @mousedown="startDrag(disk, 0, $event)"
          >
            <div class="disk-surface" :style="diskColor(disk.colorId)"></div>
          </div>
        </template>

        <template v-for="disk in midPillar" :key="disk.id">
          <div
            class="game-disk"
            :class="{ 
              'can-move': isTopDisk(disk, 1),
              'hidden-disk': activeDisk?.id === disk.id
            }"
            :style="diskStyle(disk, 1)"
            @mousedown="startDrag(disk, 1, $event)"
          >
            <div class="disk-surface" :style="diskColor(disk.colorId)"></div>
          </div>
        </template>

        <template v-for="disk in rightPillar" :key="disk.id">
          <div
            class="game-disk"
            :class="{ 
              'can-move': isTopDisk(disk, 2),
              'hidden-disk': activeDisk?.id === disk.id
            }"
            :style="diskStyle(disk, 2)"
            @mousedown="startDrag(disk, 2, $event)"
          >
            <div class="disk-surface" :style="diskColor(disk.colorId)"></div>
          </div>
        </template>
      </div>

      <div 
        v-if="activeDisk" 
        class="floating-drag"
        :style="dragStyle"
      >
        <div class="disk-surface" :style="diskColor(activeDisk.colorId)"></div>
      </div>
    </div>

    <div v-if="gameWon" class="win-overlay">
      <div class="win-content">
        <h2>恭喜完成！</h2>
        <p>你用了 {{ steps }} 步完成了汉诺塔</p>
        <button class="btn-play-again" @click="restart">再玩一次</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const DISK_COUNT = 5
const DISK_H = 30
const MIN_W = 80
const MAX_W = 220
const PILLAR_X = [25, 50, 75]

const steps = ref(0)
const gameWon = ref(false)
const dragging = ref(false)

const leftPillar = ref([])
const midPillar = ref([])
const rightPillar = ref([])

const activeDisk = ref(null)
const dragData = {
  fromIndex: -1,
  offsetX: 0,
  offsetY: 0,
  x: 0,
  y: 0
}

const colorList = [
  { id: 1, main: '#e74c3c', light: '#ff6b6b', dark: '#c0392b' },
  { id: 2, main: '#e67e22', light: '#f39c12', dark: '#d35400' },
  { id: 3, main: '#f1c40f', light: '#f7dc6f', dark: '#f39c12' },
  { id: 4, main: '#2ecc71', light: '#58d68d', dark: '#27ae60' },
  { id: 5, main: '#3498db', light: '#5dade2', dark: '#2980b9' }
]

const dragStyle = computed(() => {
  if (!activeDisk.value) return {}
  return {
    width: activeDisk.value.width + 'px',
    height: DISK_H + 'px',
    left: (dragData.x - dragData.offsetX) + 'px',
    top: (dragData.y - dragData.offsetY - 40) + 'px'
  }
})

function getPillar(index) {
  if (index === 0) return leftPillar.value
  if (index === 1) return midPillar.value
  if (index === 2) return rightPillar.value
  return []
}

function initGame() {
  leftPillar.value = []
  midPillar.value = []
  rightPillar.value = []
  steps.value = 0
  gameWon.value = false
  activeDisk.value = null
  dragging.value = false

  for (let i = 0; i < DISK_COUNT; i++) {
    const size = DISK_COUNT - i
    const width = MAX_W - (MAX_W - MIN_W) * i / (DISK_COUNT - 1)
    leftPillar.value.push({
      id: i + 1,
      size: size,
      width: width,
      colorId: i + 1
    })
  }
}

function isTopDisk(disk, pillarIndex) {
  const pillar = getPillar(pillarIndex)
  const topOne = pillar[pillar.length - 1]
  const isTop = topOne?.id === disk.id
  const notDragging = !dragging.value || activeDisk.value?.id !== disk.id
  return isTop && notDragging
}

function diskStyle(disk, pillarIndex) {
  if (activeDisk.value?.id === disk.id) {
    return { display: 'none' }
  }
  
  const pillar = getPillar(pillarIndex)
  const idx = pillar.findIndex(d => d.id === disk.id)
  const posX = PILLAR_X[pillarIndex]
  
  return {
    width: disk.width + 'px',
    height: DISK_H + 'px',
    left: posX + '%',
    bottom: idx * DISK_H + 'px'
  }
}

function diskColor(colorId) {
  const c = colorList.find(item => item.id === colorId)
  if (!c) return {}
  return {
    background: 'linear-gradient(180deg, ' + c.light + ' 0%, ' + c.main + ' 40%, ' + c.dark + ' 100%)'
  }
}

function startDrag(disk, pillarIndex, event) {
  if (dragging.value) return
  
  const pillar = getPillar(pillarIndex)
  if (pillar[pillar.length - 1]?.id !== disk.id) return

  event.preventDefault()
  event.stopPropagation()
  
  const rect = event.currentTarget.getBoundingClientRect()
  
  dragData.fromIndex = pillarIndex
  dragData.x = event.clientX
  dragData.y = event.clientY
  dragData.offsetX = event.clientX - rect.left - rect.width / 2
  dragData.offsetY = event.clientY - rect.top - rect.height / 2
  
  activeDisk.value = disk
  dragging.value = true
  
  const newList = pillar.filter(d => d.id !== disk.id)
  if (pillarIndex === 0) leftPillar.value = newList
  else if (pillarIndex === 1) midPillar.value = newList
  else rightPillar.value = newList
}

function handleMouseMove(event) {
  if (!dragging.value || !activeDisk.value) return
  dragData.x = event.clientX
  dragData.y = event.clientY
}

function handleMouseUp(event) {
  if (!dragging.value || !activeDisk.value) return

  const disk = activeDisk.value
  const board = event.currentTarget
  const boardRect = board.getBoundingClientRect()
  const relativeX = (event.clientX - boardRect.left) / boardRect.width * 100
  
  let targetIndex = -1
  let minDist = Infinity
  
  for (let i = 0; i < 3; i++) {
    const dist = Math.abs(relativeX - PILLAR_X[i])
    if (dist < 15 && dist < minDist) {
      minDist = dist
      targetIndex = i
    }
  }
  
  if (targetIndex >= 0 && canPlaceDisk(disk, targetIndex)) {
    placeToPillar(disk, targetIndex)
    steps.value++
    checkVictory()
  } else {
    placeToPillar(disk, dragData.fromIndex)
  }
  
  dragging.value = false
  activeDisk.value = null
}

function canPlaceDisk(disk, pillarIndex) {
  const pillar = getPillar(pillarIndex)
  if (pillar.length === 0) return true
  const topDisk = pillar[pillar.length - 1]
  return disk.size < topDisk.size
}

function placeToPillar(disk, pillarIndex) {
  if (pillarIndex === 0) leftPillar.value.push(disk)
  else if (pillarIndex === 1) midPillar.value.push(disk)
  else rightPillar.value.push(disk)
}

function checkVictory() {
  if (rightPillar.value.length === DISK_COUNT) {
    gameWon.value = true
  }
}

function restart() {
  initGame()
}

onMounted(() => {
  initGame()
})
</script>

<style scoped>
.game-wrapper {
  width: 100%;
  max-width: 900px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.top-bar {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 0 20px;
}

.game-title {
  font-size: 2.2rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
  letter-spacing: 3px;
}

.game-controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.step-counter {
  font-size: 1.1rem;
  color: #ecf0f1;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.1);
  padding: 8px 18px;
  border-radius: 20px;
}

.btn-reset {
  padding: 8px 22px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 3px 12px rgba(231, 76, 60, 0.4);
}

.btn-reset:hover {
  transform: translateY(-1px);
  box-shadow: 0 5px 15px rgba(231, 76, 60, 0.5);
}

.play-board {
  position: relative;
  width: 100%;
  height: 350px;
  user-select: none;
}

.wooden-base {
  position: absolute;
  bottom: 0;
  left: 5%;
  right: 5%;
  height: 25px;
  background: linear-gradient(180deg, #8b5a2b 0%, #654321 50%, #4a2c0f 100%);
  border-radius: 6px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
}

.vertical-pillar {
  position: absolute;
  bottom: 25px;
  width: 16px;
  height: 280px;
  background: linear-gradient(90deg, #6b4423 0%, #8b5a2b 30%, #a07850 50%, #8b5a2b 70%, #6b4423 100%);
  transform: translateX(-50%);
  border-radius: 4px 4px 0 0;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.3);
}

.p-1 { left: 25%; }
.p-2 { left: 50%; }
.p-3 { left: 75%; }

.all-disks {
  position: absolute;
  bottom: 25px;
  left: 0;
  right: 0;
  height: 280px;
  z-index: 10;
}

.game-disk {
  position: absolute;
  transform: translateX(-50%);
  height: 30px;
  border-radius: 6px;
  cursor: default;
  transition: filter 0.15s ease;
  z-index: 20;
}

.game-disk.can-move {
  cursor: grab;
}

.game-disk.can-move:hover {
  filter: brightness(1.1) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4));
}

.game-disk.hidden-disk {
  visibility: hidden;
}

.disk-surface {
  width: 100%;
  height: 100%;
  border-radius: 6px;
  position: relative;
  box-shadow: 0 3px 10px rgba(0,0,0,0.4), 0 1px 2px rgba(255,255,255,0.2) inset;
}

.disk-surface::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 8px;
  right: 8px;
  height: 3px;
  background: linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 100%);
  border-radius: 2px;
}

.floating-drag {
  position: fixed;
  pointer-events: none;
  border-radius: 6px;
  filter: drop-shadow(0 15px 25px rgba(0, 0, 0, 0.5));
  z-index: 1000;
}

.win-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.win-content {
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
  padding: 40px 50px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  animation: slideUp 0.4s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.win-content h2 {
  font-size: 2.2rem;
  font-weight: bold;
  color: #f1c40f;
  margin-bottom: 15px;
}

.win-content p {
  font-size: 1.2rem;
  color: #ecf0f1;
  margin-bottom: 30px;
}

.btn-play-again {
  padding: 12px 35px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  border: none;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4);
}

.btn-play-again:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(46, 204, 113, 0.5);
}
</style>
