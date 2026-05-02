<template>
  <div class="hanoi-container" ref="containerRef">
    <div class="game-header">
      <h1 class="title">汉诺塔</h1>
      <div class="info">
        <span class="moves">步数: {{ moveCount }}</span>
        <button class="reset-btn" @click="resetGame">重新开始</button>
      </div>
    </div>

    <div class="game-area" ref="gameAreaRef" @mousemove="onMouseMove" @mouseup="onMouseUp" @mouseleave="onMouseUp">
      <div class="base-plate"></div>
      
      <div class="pillars">
        <div 
          v-for="(pillar, index) in pillars" 
          :key="index" 
          class="pillar-wrapper"
          :data-pillar-index="index"
        >
          <div class="pillar">
            <div class="pillar-top"></div>
            <div class="pillar-body"></div>
            <div class="pillar-base"></div>
          </div>
          
          <div class="disks-stack">
            <div
              v-for="(disk, diskIndex) in pillar.disks"
              :key="disk.id"
              class="disk"
              :class="{
                'is-top': diskIndex === pillar.disks.length - 1,
                'is-dragging': draggedDisk?.id === disk.id
              }"
              :style="getDiskStyle(disk, diskIndex, index)"
              :data-disk-id="disk.id"
              :data-pillar-index="index"
              @mousedown="onDiskMouseDown(disk, index, diskIndex, $event)"
            >
              <div class="disk-inner">
                <div class="disk-top"></div>
                <div class="disk-side"></div>
                <div class="disk-edge"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="isComplete" class="complete-overlay">
      <div class="complete-modal">
        <h2 class="complete-title">恭喜完成！</h2>
        <p class="complete-message">你用了 {{ moveCount }} 步完成了汉诺塔！</p>
        <button class="complete-btn" @click="resetGame">再玩一次</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'

const containerRef = ref(null)
const gameAreaRef = ref(null)

const DISK_COUNT = 5
const DISK_THICKNESS = 30
const MIN_DISK_WIDTH = 60
const MAX_DISK_WIDTH = 200
const PILLAR_HEIGHT = 250
const GRAVITY = 0.5
const BOUNCE_DAMPING = 0.6
const FRICTION = 0.92
const LIFT_HEIGHT = 80

const moveCount = ref(0)
const isComplete = ref(false)

const pillars = reactive([
  { index: 0, disks: [] },
  { index: 1, disks: [] },
  { index: 2, disks: [] }
])

const draggedDisk = ref(null)
const dragState = reactive({
  isDragging: false,
  disk: null,
  fromPillarIndex: -1,
  startX: 0,
  startY: 0,
  diskStartX: 0,
  diskStartY: 0,
  velocityX: 0,
  velocityY: 0,
  lastMouseX: 0,
  lastMouseY: 0,
  tiltX: 0,
  tiltY: 0,
  tiltVelocityX: 0,
  tiltVelocityY: 0,
  floatingY: 0
})

const diskPositions = reactive(new Map())
const diskAnimations = reactive(new Map())

const diskColors = [
  '#e74c3c',
  '#e67e22',
  '#f1c40f',
  '#2ecc71',
  '#3498db',
  '#9b59b6',
  '#1abc9c'
]

function initGame() {
  pillars[0].disks = []
  pillars[1].disks = []
  pillars[2].disks = []
  moveCount.value = 0
  isComplete.value = false
  diskPositions.clear()
  diskAnimations.clear()

  for (let i = DISK_COUNT; i >= 1; i--) {
    const disk = {
      id: i,
      size: i,
      width: MIN_DISK_WIDTH + (MAX_DISK_WIDTH - MIN_DISK_WIDTH) * (DISK_COUNT - i) / (DISK_COUNT - 1),
      color: diskColors[i - 1] || `hsl(${i * 40}, 70%, 50%)`,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      isFloating: false
    }
    pillars[0].disks.push(disk)
    diskPositions.set(disk.id, { x: 0, y: 0, tiltX: 0, tiltY: 0, opacity: 1 })
  }
}

function getDiskStyle(disk, diskIndex, pillarIndex) {
  const pos = diskPositions.get(disk.id) || { x: 0, y: 0, tiltX: 0, tiltY: 0, opacity: 1 }
  const isDragging = draggedDisk?.id === disk.id
  
  const baseY = -(diskIndex * DISK_THICKNESS)
  
  let transform = `translateX(${pos.x}px) translateY(${pos.y + baseY}px)`
  let zIndex = diskIndex + 1
  let filter = ''
  let cursor = 'default'
  let opacity = pos.opacity

  if (isDragging) {
    transform = `translateX(${dragState.diskStartX + pos.x}px) translateY(${dragState.diskStartY + pos.y}px) rotateX(${pos.tiltY}deg) rotateY(${pos.tiltX}deg)`
    zIndex = 1000
    filter = 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))'
    cursor = 'grabbing'
    opacity = 1
  } else if (diskIndex === pillars[pillarIndex].disks.length - 1 && !dragState.isDragging) {
    cursor = 'grab'
  }

  return {
    width: `${disk.width}px`,
    height: `${DISK_THICKNESS}px`,
    '--disk-color': disk.color,
    '--disk-color-dark': darkenColor(disk.color, 20),
    '--disk-color-light': lightenColor(disk.color, 15),
    transform,
    zIndex,
    filter,
    cursor,
    opacity
  }
}

function darkenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.max((num >> 16) - amt, 0)
  const G = Math.max(((num >> 8) & 0x00FF) - amt, 0)
  const B = Math.max((num & 0x0000FF) - amt, 0)
  return `rgb(${R}, ${G}, ${B})`
}

function lightenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.min((num >> 16) + amt, 255)
  const G = Math.min(((num >> 8) & 0x00FF) + amt, 255)
  const B = Math.min((num & 0x0000FF) + amt, 255)
  return `rgb(${R}, ${G}, ${B})`
}

function onDiskMouseDown(disk, pillarIndex, diskIndex, event) {
  if (dragState.isDragging) return
  
  const pillar = pillars[pillarIndex]
  if (diskIndex !== pillar.disks.length - 1) return

  event.preventDefault()
  
  draggedDisk.value = disk
  dragState.isDragging = true
  dragState.disk = disk
  dragState.fromPillarIndex = pillarIndex
  dragState.startX = event.clientX
  dragState.startY = event.clientY
  dragState.lastMouseX = event.clientX
  dragState.lastMouseY = event.clientY
  dragState.velocityX = 0
  dragState.velocityY = 0
  dragState.tiltX = 0
  dragState.tiltY = 0
  dragState.tiltVelocityX = 0
  dragState.tiltVelocityY = 0
  dragState.floatingY = 0
  
  const pos = diskPositions.get(disk.id) || { x: 0, y: 0 }
  dragState.diskStartX = pos.x
  dragState.diskStartY = pos.y - (diskIndex * DISK_THICKNESS) - LIFT_HEIGHT

  const pillarDisks = [...pillar.disks]
  pillarDisks.pop()
  pillar.disks = pillarDisks

  diskPositions.set(disk.id, {
    x: 0,
    y: LIFT_HEIGHT,
    tiltX: 0,
    tiltY: 0,
    opacity: 1
  })
}

function onMouseMove(event) {
  if (!dragState.isDragging || !dragState.disk) return

  const deltaX = event.clientX - dragState.startX
  const deltaY = event.clientY - dragState.startY
  
  const currentVelocityX = event.clientX - dragState.lastMouseX
  const currentVelocityY = event.clientY - dragState.lastMouseY
  
  dragState.velocityX = dragState.velocityX * 0.8 + currentVelocityX * 0.2
  dragState.velocityY = dragState.velocityY * 0.8 + currentVelocityY * 0.2

  const tiltTargetX = Math.max(-15, Math.min(15, dragState.velocityX * 0.8))
  const tiltTargetY = Math.max(-10, Math.min(10, -dragState.velocityY * 0.5))
  
  dragState.tiltVelocityX += (tiltTargetX - dragState.tiltX) * 0.15
  dragState.tiltVelocityY += (tiltTargetY - dragState.tiltY) * 0.15
  
  dragState.tiltVelocityX *= 0.9
  dragState.tiltVelocityY *= 0.9
  
  dragState.tiltX += dragState.tiltVelocityX
  dragState.tiltY += dragState.tiltVelocityY

  dragState.tiltX = Math.max(-20, Math.min(20, dragState.tiltX))
  dragState.tiltY = Math.max(-15, Math.min(15, dragState.tiltY))

  diskPositions.set(dragState.disk.id, {
    x: deltaX,
    y: deltaY + LIFT_HEIGHT,
    tiltX: dragState.tiltX,
    tiltY: dragState.tiltY,
    opacity: 1
  })

  dragState.lastMouseX = event.clientX
  dragState.lastMouseY = event.clientY
}

function onMouseUp(event) {
  if (!dragState.isDragging || !dragState.disk) return

  const disk = dragState.disk
  const targetPillarIndex = getNearestPillar(event.clientX)
  
  if (targetPillarIndex !== -1 && canPlaceDisk(disk, targetPillarIndex)) {
    placeDiskWithAnimation(disk, targetPillarIndex)
    moveCount.value++
    checkWinCondition()
  } else {
    returnDiskToPillar(disk, dragState.fromPillarIndex)
  }

  dragState.isDragging = false
  dragState.disk = null
  draggedDisk.value = null
}

function getNearestPillar(mouseX) {
  const gameArea = gameAreaRef.value
  if (!gameArea) return -1

  const rect = gameArea.getBoundingClientRect()
  const pillars = gameArea.querySelectorAll('.pillar-wrapper')
  
  let nearestIndex = -1
  let minDistance = Infinity

  pillars.forEach((pillarEl, index) => {
    const pillarRect = pillarEl.getBoundingClientRect()
    const pillarCenterX = pillarRect.left + pillarRect.width / 2
    const distance = Math.abs(mouseX - pillarCenterX)
    
    if (distance < 120 && distance < minDistance) {
      minDistance = distance
      nearestIndex = index
    }
  })

  return nearestIndex
}

function canPlaceDisk(disk, pillarIndex) {
  const pillar = pillars[pillarIndex]
  if (pillar.disks.length === 0) return true
  
  const topDisk = pillar.disks[pillar.disks.length - 1]
  return disk.size > topDisk.size
}

function placeDiskWithAnimation(disk, targetPillarIndex) {
  const pillar = pillars[targetPillarIndex]
  const targetStackIndex = pillar.disks.length
  
  pillar.disks.push(disk)
  
  const currentPos = diskPositions.get(disk.id) || { x: 0, y: 0, tiltX: 0, tiltY: 0 }
  
  const gameArea = gameAreaRef.value
  if (gameArea) {
    const targetPillar = gameArea.querySelectorAll('.pillar-wrapper')[targetPillarIndex]
    const fromPillar = gameArea.querySelectorAll('.pillar-wrapper')[dragState.fromPillarIndex]
    
    if (targetPillar && fromPillar) {
      const targetRect = targetPillar.getBoundingClientRect()
      const fromRect = fromPillar.getBoundingClientRect()
      
      const targetCenterX = targetRect.left + targetRect.width / 2
      const fromCenterX = fromRect.left + fromRect.width / 2
      
      const relativeX = targetCenterX - fromCenterX
      
      animateDiskToPosition(
        disk,
        currentPos.x + relativeX,
        -(targetStackIndex * DISK_THICKNESS),
        currentPos.tiltX,
        currentPos.tiltY,
        dragState.velocityX,
        dragState.velocityY
      )
    }
  }
}

function returnDiskToPillar(disk, pillarIndex) {
  const pillar = pillars[pillarIndex]
  const targetStackIndex = pillar.disks.length
  
  pillar.disks.push(disk)
  
  const currentPos = diskPositions.get(disk.id) || { x: 0, y: 0, tiltX: 0, tiltY: 0 }
  
  animateDiskToPosition(
    disk,
    0,
    -(targetStackIndex * DISK_THICKNESS),
    currentPos.tiltX,
    currentPos.tiltY,
    dragState.velocityX,
    dragState.velocityY
  )
}

function animateDiskToPosition(disk, targetX, targetY, initialTiltX, initialTiltY, initialVelX, initialVelY) {
  const startPos = diskPositions.get(disk.id) || { x: 0, y: 0, tiltX: 0, tiltY: 0 }
  
  const state = {
    x: startPos.x,
    y: startPos.y,
    velX: initialVelX * 0.5,
    velY: initialVelY * 0.3,
    tiltX: initialTiltX,
    tiltY: initialTiltY,
    tiltVelX: initialTiltX * 0.1,
    tiltVelY: initialTiltY * 0.1,
    targetX,
    targetY,
    hasBounced: false,
    frame: 0
  }

  function animate() {
    state.frame++
    
    if (Math.abs(state.x - state.targetX) > 1) {
      const diffX = state.targetX - state.x
      state.velX += diffX * 0.08
      state.velX *= 0.92
      state.x += state.velX
    } else {
      state.x = state.targetX
      state.velX *= 0.5
    }
    
    if (!state.hasBounced || Math.abs(state.velY) > 0.5) {
      state.velY += GRAVITY * 2
      state.y += state.velY
      
      if (state.y <= state.targetY) {
        state.y = state.targetY
        if (Math.abs(state.velY) > 1) {
          state.velY = -state.velY * BOUNCE_DAMPING
          state.hasBounced = true
          
          state.tiltVelX += state.velX * 0.3
          state.tiltVelY += state.velY * 0.2
        } else {
          state.velY = 0
        }
      }
    } else {
      state.y = state.targetY
      state.velY = 0
    }
    
    state.tiltX += state.tiltVelX
    state.tiltY += state.tiltVelY
    state.tiltVelX *= 0.88
    state.tiltVelY *= 0.88
    
    state.tiltX *= 0.94
    state.tiltY *= 0.94
    
    diskPositions.set(disk.id, {
      x: state.x,
      y: state.y,
      tiltX: state.tiltX,
      tiltY: state.tiltY,
      opacity: 1
    })
    
    const isStable = Math.abs(state.x - state.targetX) < 0.5 &&
                     Math.abs(state.y - state.targetY) < 0.5 &&
                     Math.abs(state.velY) < 0.1 &&
                     Math.abs(state.tiltX) < 0.5 &&
                     Math.abs(state.tiltY) < 0.5
    
    if (!isStable && state.frame < 500) {
      requestAnimationFrame(animate)
    } else {
      diskPositions.set(disk.id, {
        x: state.targetX,
        y: state.targetY,
        tiltX: 0,
        tiltY: 0,
        opacity: 1
      })
    }
  }

  requestAnimationFrame(animate)
}

function checkWinCondition() {
  const targetPillar = pillars[2]
  if (targetPillar.disks.length === DISK_COUNT) {
    isComplete.value = true
  }
}

function resetGame() {
  initGame()
}

onMounted(() => {
  initGame()
})
</script>

<style scoped>
.hanoi-container {
  width: 100%;
  max-width: 900px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}

.game-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  letter-spacing: 4px;
}

.info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.moves {
  font-size: 1.2rem;
  color: #ecf0f1;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.1);
  padding: 10px 20px;
  border-radius: 25px;
  backdrop-filter: blur(10px);
}

.reset-btn {
  padding: 10px 25px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  border: none;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
}

.reset-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.5);
}

.game-area {
  position: relative;
  width: 100%;
  height: 400px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  padding: 0 40px 60px 40px;
  perspective: 1000px;
}

.base-plate {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%) rotateX(10deg);
  width: 80%;
  height: 30px;
  background: linear-gradient(180deg, #8b4513 0%, #654321 50%, #4a2c0f 100%);
  border-radius: 8px;
  box-shadow: 
    0 10px 30px rgba(0, 0, 0, 0.5),
    0 0 0 3px rgba(255, 255, 255, 0.1) inset,
    0 -2px 10px rgba(255, 255, 255, 0.2) inset;
}

.pillars {
  position: absolute;
  bottom: 50px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  padding: 0 80px;
  height: calc(100% - 50px);
}

.pillar-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.pillar {
  position: relative;
  width: 20px;
  height: 250px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pillar-top {
  width: 30px;
  height: 15px;
  background: linear-gradient(180deg, #d4a574 0%, #c19a6b 50%, #a07850 100%);
  border-radius: 4px 4px 0 0;
  box-shadow: 
    0 -2px 8px rgba(255, 255, 255, 0.3) inset,
    0 2px 4px rgba(0, 0, 0, 0.2);
}

.pillar-body {
  width: 20px;
  height: 220px;
  background: linear-gradient(90deg, #8b6914 0%, #d4a574 30%, #c19a6b 50%, #a07850 100%);
  box-shadow: 
    -3px 0 8px rgba(0, 0, 0, 0.3) inset,
    3px 0 8px rgba(255, 255, 255, 0.1) inset;
}

.pillar-base {
  width: 40px;
  height: 20px;
  background: linear-gradient(180deg, #c19a6b 0%, #a07850 50%, #8b6914 100%);
  border-radius: 0 0 4px 4px;
  box-shadow: 
    0 4px 8px rgba(0, 0, 0, 0.3),
    0 2px 4px rgba(255, 255, 255, 0.2) inset;
}

.disks-stack {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  pointer-events: none;
}

.disk {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: auto;
  transition: filter 0.2s ease;
  transform-style: preserve-3d;
}

.disk.is-dragging {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 1000;
}

.disk-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
}

.disk-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 8px;
  background: linear-gradient(180deg, var(--disk-color-light) 0%, var(--disk-color) 100%);
  border-radius: 8px 8px 0 0;
  box-shadow: 
    0 2px 10px rgba(0, 0, 0, 0.2),
    0 1px 3px rgba(255, 255, 255, 0.3) inset;
}

.disk-side {
  position: absolute;
  top: 8px;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, var(--disk-color) 0%, var(--disk-color-dark) 100%);
  border-radius: 0 0 8px 8px;
  box-shadow: 
    0 4px 15px rgba(0, 0, 0, 0.4),
    -3px 0 8px rgba(0, 0, 0, 0.2) inset,
    3px 0 8px rgba(255, 255, 255, 0.1) inset;
}

.disk-edge {
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  height: 4px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 100%);
  border-radius: 6px;
  pointer-events: none;
}

.disk.is-top:not(.is-dragging) {
  cursor: grab;
}

.disk.is-top:not(.is-dragging):hover {
  filter: brightness(1.1) drop-shadow(0 5px 15px rgba(0, 0, 0, 0.3));
}

.complete-overlay {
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

.complete-modal {
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
  padding: 50px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  animation: modalSlideIn 0.5s ease;
}

@keyframes modalSlideIn {
  from {
    transform: scale(0.8) translateY(30px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}

.complete-title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #f1c40f;
  margin-bottom: 20px;
  text-shadow: 0 0 20px rgba(241, 196, 15, 0.5);
}

.complete-message {
  font-size: 1.3rem;
  color: #ecf0f1;
  margin-bottom: 30px;
  line-height: 1.6;
}

.complete-btn {
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  border: none;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(46, 204, 113, 0.4);
}

.complete-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(46, 204, 113, 0.5);
}
</style>
