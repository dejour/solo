<template>
  <div class="game-container">
    <div class="header">
      <h1>汉诺塔</h1>
      <div class="controls">
        <span class="steps">步数: {{ steps }}</span>
        <button class="reset" @click="reset">重新开始</button>
      </div>
    </div>

    <div 
      class="play-area" 
      ref="playArea"
      @mousemove="handleMove" 
      @mouseup="handleUp" 
      @mouseleave="handleUp"
    >
      <div class="base"></div>
      
      <div class="all-pillars">
        <div class="pillar-slot" ref="pillar0">
          <div class="pillar">
            <div class="pillar-top"></div>
            <div class="pillar-mid"></div>
            <div class="pillar-bottom"></div>
          </div>
          <div class="disk-area">
            <div
              v-for="(d, i) in pillars[0].disks"
              :key="d.id"
              class="disk"
              :class="{ 
                top: i === pillars[0].disks.length - 1 && !dragging,
                hidden: draggedDisk?.id === d.id
              }"
              :style="diskStyle(d, i)"
              @mousedown="pickup(d, 0, i, $event)"
            >
              <div class="disk-body" :style="colorStyle(d.colorId)">
                <div class="hole"></div>
                <div class="shine"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="pillar-slot" ref="pillar1">
          <div class="pillar">
            <div class="pillar-top"></div>
            <div class="pillar-mid"></div>
            <div class="pillar-bottom"></div>
          </div>
          <div class="disk-area">
            <div
              v-for="(d, i) in pillars[1].disks"
              :key="d.id"
              class="disk"
              :class="{ 
                top: i === pillars[1].disks.length - 1 && !dragging,
                hidden: draggedDisk?.id === d.id
              }"
              :style="diskStyle(d, i)"
              @mousedown="pickup(d, 1, i, $event)"
            >
              <div class="disk-body" :style="colorStyle(d.colorId)">
                <div class="hole"></div>
                <div class="shine"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="pillar-slot" ref="pillar2">
          <div class="pillar">
            <div class="pillar-top"></div>
            <div class="pillar-mid"></div>
            <div class="pillar-bottom"></div>
          </div>
          <div class="disk-area">
            <div
              v-for="(d, i) in pillars[2].disks"
              :key="d.id"
              class="disk"
              :class="{ 
                top: i === pillars[2].disks.length - 1 && !dragging,
                hidden: draggedDisk?.id === d.id
              }"
              :style="diskStyle(d, i)"
              @mousedown="pickup(d, 2, i, $event)"
            >
              <div class="disk-body" :style="colorStyle(d.colorId)">
                <div class="hole"></div>
                <div class="shine"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div 
        v-if="draggedDisk" 
        class="floating"
        :style="floatStyle"
      >
        <div class="disk-body" :style="colorStyle(draggedDisk.colorId)">
          <div class="hole"></div>
          <div class="shine"></div>
        </div>
      </div>
    </div>

    <div v-if="won" class="win-screen">
      <div class="win-box">
        <h2>恭喜完成！</h2>
        <p>你用了 {{ steps }} 步完成了汉诺塔！</p>
        <button class="play-again" @click="reset">再玩一次</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

const playArea = ref(null)
const pillar0 = ref(null)
const pillar1 = ref(null)
const pillar2 = ref(null)

const TOTAL = 5
const DISK_H = 28
const MIN_W = 70
const MAX_W = 210
const GRAVITY = 0.6
const BOUNCE = 0.5
const LIFT = 50

const steps = ref(0)
const won = ref(false)
const dragging = ref(false)

const pillars = reactive([
  { disks: [] },
  { disks: [] },
  { disks: [] }
])

const draggedDisk = ref(null)
const dragState = reactive({
  fromPillar: -1,
  offsetX: 0,
  offsetY: 0,
  x: 0,
  y: 0,
  velX: 0,
  velY: 0,
  lastX: 0,
  lastY: 0,
  tiltX: 0,
  tiltY: 0
})

const colors = {
  1: { c1: '#e74c3c', c2: '#c0392b', c3: '#ff6b6b' },
  2: { c1: '#e67e22', c2: '#d35400', c3: '#f39c12' },
  3: { c1: '#f1c40f', c2: '#f39c12', c3: '#f7dc6f' },
  4: { c1: '#2ecc71', c2: '#27ae60', c3: '#58d68d' },
  5: { c1: '#3498db', c2: '#2980b9', c3: '#5dade2' }
}

const floatStyle = computed(() => {
  if (!draggedDisk.value) return {}
  return {
    width: draggedDisk.value.width + 'px',
    height: DISK_H + 'px',
    left: (dragState.x - dragState.offsetX) + 'px',
    top: (dragState.y - dragState.offsetY - LIFT) + 'px',
    transform: `rotateX(${dragState.tiltY}deg) rotateY(${dragState.tiltX}deg)`
  }
})

function init() {
  pillars[0].disks = []
  pillars[1].disks = []
  pillars[2].disks = []
  steps.value = 0
  won.value = false
  draggedDisk.value = null
  dragging.value = false

  for (let i = TOTAL; i >= 1; i--) {
    const w = MIN_W + (MAX_W - MIN_W) * (TOTAL - i) / (TOTAL - 1)
    pillars[0].disks.push({
      id: i,
      size: i,
      width: w,
      colorId: i
    })
  }
}

function diskStyle(disk, index) {
  return {
    width: disk.width + 'px',
    height: DISK_H + 'px',
    bottom: (index * DISK_H) + 'px'
  }
}

function colorStyle(id) {
  const c = colors[id]
  return {
    '--c1': c.c1,
    '--c2': c.c2,
    '--c3': c.c3
  }
}

function getPillarRef(index) {
  if (index === 0) return pillar0.value
  if (index === 1) return pillar1.value
  if (index === 2) return pillar2.value
  return null
}

function pickup(disk, pillarIndex, diskIndex, event) {
  if (dragging.value) return
  
  const p = pillars[pillarIndex]
  if (diskIndex !== p.disks.length - 1) return

  event.preventDefault()
  
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  
  dragState.fromPillar = pillarIndex
  dragState.x = event.clientX
  dragState.y = event.clientY
  dragState.lastX = event.clientX
  dragState.lastY = event.clientY
  dragState.offsetX = event.clientX - rect.left - rect.width / 2
  dragState.offsetY = event.clientY - rect.top - rect.height / 2
  dragState.velX = 0
  dragState.velY = 0
  dragState.tiltX = 0
  dragState.tiltY = 0
  
  draggedDisk.value = disk
  dragging.value = true
  
  const newDisks = [...p.disks]
  newDisks.pop()
  p.disks = newDisks
}

function handleMove(event) {
  if (!dragging.value || !draggedDisk.value) return

  const dx = event.clientX - dragState.lastX
  const dy = event.clientY - dragState.lastY
  
  dragState.velX = dragState.velX * 0.6 + dx * 0.4
  dragState.velY = dragState.velY * 0.6 + dy * 0.4
  
  dragState.tiltX = Math.max(-10, Math.min(10, dragState.velX * 0.4))
  dragState.tiltY = Math.max(-6, Math.min(6, -dragState.velY * 0.25))

  dragState.x = event.clientX
  dragState.y = event.clientY
  dragState.lastX = event.clientX
  dragState.lastY = event.clientY
}

function handleUp(event) {
  if (!dragging.value || !draggedDisk.value) return

  const disk = draggedDisk.value
  const target = findNearest(event.clientX)
  
  if (target >= 0 && canDrop(disk, target)) {
    dropDisk(disk, target)
    steps.value++
    checkWin()
  } else {
    dropDisk(disk, dragState.fromPillar)
  }
}

function findNearest(mouseX) {
  let nearest = -1
  let minDist = Infinity

  for (let i = 0; i < 3; i++) {
    const el = getPillarRef(i)
    if (!el) continue
    
    const rect = el.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const dist = Math.abs(mouseX - centerX)
    
    if (dist < 140 && dist < minDist) {
      minDist = dist
      nearest = i
    }
  }

  return nearest
}

function canDrop(disk, pillarIndex) {
  const p = pillars[pillarIndex]
  if (p.disks.length === 0) return true
  const top = p.disks[p.disks.length - 1]
  return disk.size > top.size
}

function dropDisk(disk, pillarIndex) {
  const p = pillars[pillarIndex]
  p.disks.push(disk)
  
  animateFall(disk, pillarIndex)
}

function animateFall(disk, targetPillar) {
  const pillarEl = getPillarRef(targetPillar)
  if (!pillarEl) {
    endDrag()
    return
  }
  
  const rect = pillarEl.getBoundingClientRect()
  const p = pillars[targetPillar]
  const idx = p.disks.length - 1
  
  const targetCenterX = rect.left + rect.width / 2
  const targetX = targetCenterX - dragState.offsetX
  const targetY = rect.bottom - 20 - (idx + 1) * DISK_H - LIFT + dragState.offsetY
  
  let velX = dragState.velX * 0.3
  let velY = dragState.velY * 0.15 + 2
  let currX = dragState.x - dragState.offsetX
  let currY = dragState.y - dragState.offsetY - LIFT
  let tiltX = dragState.tiltX
  let tiltY = dragState.tiltY
  
  function tick() {
    const diffX = targetX - currX
    velX += diffX * 0.08
    velX *= 0.94
    currX += velX
    
    velY += GRAVITY
    currY += velY
    
    if (currY >= targetY) {
      currY = targetY
      if (Math.abs(velY) > 1) {
        velY = -velY * BOUNCE
      } else {
        velY = 0
        currY = targetY
      }
    }
    
    tiltX *= 0.92
    tiltY *= 0.92
    
    dragState.x = currX + dragState.offsetX
    dragState.y = currY + LIFT - dragState.offsetY
    dragState.tiltX = tiltX
    dragState.tiltY = tiltY
    
    const stable = Math.abs(currX - targetX) < 0.3 &&
                   Math.abs(currY - targetY) < 0.3 &&
                   Math.abs(velY) < 0.3 &&
                   Math.abs(tiltX) < 0.2 &&
                   Math.abs(tiltY) < 0.2
    
    if (!stable) {
      requestAnimationFrame(tick)
    } else {
      endDrag()
    }
  }

  requestAnimationFrame(tick)
}

function endDrag() {
  dragging.value = false
  draggedDisk.value = null
  dragState.tiltX = 0
  dragState.tiltY = 0
}

function checkWin() {
  if (pillars[2].disks.length === TOTAL) {
    won.value = true
  }
}

function reset() {
  init()
}

onMounted(() => {
  init()
})
</script>

<style scoped>
.game-container {
  width: 100%;
  max-width: 1000px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}

.header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header h1 {
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  letter-spacing: 4px;
  margin: 0;
}

.controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.steps {
  font-size: 1.2rem;
  color: #ecf0f1;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.1);
  padding: 10px 20px;
  border-radius: 25px;
  backdrop-filter: blur(10px);
}

.reset {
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

.reset:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.5);
}

.play-area {
  position: relative;
  width: 100%;
  height: 420px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  padding-bottom: 50px;
  perspective: 1200px;
  user-select: none;
}

.base {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  height: 35px;
  background: linear-gradient(180deg, #8b5a2b 0%, #654321 40%, #4a2c0f 100%);
  border-radius: 10px;
  box-shadow: 
    0 15px 40px rgba(0, 0, 0, 0.6),
    0 0 0 2px rgba(255, 255, 255, 0.05) inset,
    0 -3px 15px rgba(255, 255, 255, 0.1) inset;
}

.all-pillars {
  position: absolute;
  bottom: 50px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  padding: 0 60px;
  height: calc(100% - 50px);
}

.pillar-slot {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  width: 280px;
}

.pillar {
  position: relative;
  width: 22px;
  height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 5;
}

.pillar-top {
  width: 32px;
  height: 16px;
  background: linear-gradient(180deg, #d4a574 0%, #c19a6b 50%, #a07850 100%);
  border-radius: 5px 5px 0 0;
  box-shadow: 
    0 -3px 10px rgba(255, 255, 255, 0.3) inset,
    0 3px 5px rgba(0, 0, 0, 0.25);
}

.pillar-mid {
  width: 22px;
  height: 248px;
  background: linear-gradient(90deg, #7a5c3a 0%, #d4a574 25%, #c19a6b 50%, #a07850 75%, #7a5c3a 100%);
  box-shadow: 
    -4px 0 12px rgba(0, 0, 0, 0.35) inset,
    4px 0 12px rgba(255, 255, 255, 0.1) inset;
}

.pillar-bottom {
  width: 44px;
  height: 20px;
  background: linear-gradient(180deg, #c19a6b 0%, #a07850 50%, #7a5c3a 100%);
  border-radius: 0 0 5px 5px;
  box-shadow: 
    0 5px 12px rgba(0, 0, 0, 0.4),
    0 2px 5px rgba(255, 255, 255, 0.2) inset;
}

.disk-area {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  z-index: 1;
}

.disk {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  cursor: default;
  transition: filter 0.15s ease;
}

.disk.top {
  cursor: grab;
}

.disk.top:hover {
  filter: brightness(1.15) drop-shadow(0 6px 18px rgba(0, 0, 0, 0.4));
}

.disk.hidden {
  visibility: hidden;
}

.floating {
  position: fixed;
  pointer-events: none;
  filter: drop-shadow(0 25px 35px rgba(0, 0, 0, 0.6));
  z-index: 2000;
}

.disk-body {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 6px;
  background: linear-gradient(180deg, var(--c3) 0%, var(--c1) 30%, var(--c2) 100%);
  box-shadow: 
    0 4px 12px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(0, 0, 0, 0.1) inset;
}

.hole {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6b4423 0%, #8b5a2b 50%, #654321 100%);
  box-shadow: 
    0 2px 8px rgba(0, 0, 0, 0.5) inset,
    0 0 0 1px rgba(255, 255, 255, 0.05) inset;
  z-index: 10;
}

.shine {
  position: absolute;
  top: 3px;
  left: 8px;
  right: 8px;
  height: 4px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 100%);
  border-radius: 3px;
  pointer-events: none;
}

.win-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 3000;
  backdrop-filter: blur(8px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.win-box {
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
  padding: 50px 60px;
  border-radius: 25px;
  text-align: center;
  box-shadow: 
    0 25px 70px rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  animation: slideIn 0.5s ease;
}

@keyframes slideIn {
  from {
    transform: scale(0.8) translateY(30px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}

.win-box h2 {
  font-size: 2.5rem;
  font-weight: bold;
  color: #f1c40f;
  margin-bottom: 20px;
  text-shadow: 0 0 25px rgba(241, 196, 15, 0.6);
}

.win-box p {
  font-size: 1.3rem;
  color: #ecf0f1;
  margin-bottom: 35px;
  line-height: 1.6;
}

.play-again {
  padding: 15px 45px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  border: none;
  border-radius: 35px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 25px rgba(46, 204, 113, 0.5);
}

.play-again:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 35px rgba(46, 204, 113, 0.6);
}
</style>
