<template>
  <div class="game-container" ref="gameContainer">
    <!-- 开始界面 -->
    <div v-if="gameState === 'idle'" class="start-screen">
      <h1 class="title">红包雨</h1>
      <button class="start-btn" @click="startGame">开始游戏</button>
    </div>

    <!-- 游戏界面 -->
    <div v-if="gameState === 'playing'" class="game-screen">
      <!-- 顶部信息栏 -->
      <div class="info-bar">
        <div class="score">分数: {{ score }}</div>
        <div class="timer">时间: {{ timeLeft }}s</div>
      </div>

      <!-- 红包容器 -->
      <div class="packets-container">
        <div
          v-for="packet in activePackets"
          :key="packet.id"
          class="red-packet"
          :style="getPacketStyle(packet)"
          @click="clickPacket(packet, $event)"
        >
          <div class="packet-content">
            <span class="packet-text">¥</span>
          </div>
        </div>
      </div>

      <!-- 粒子容器 -->
      <div class="particles-container">
        <div
          v-for="particle in activeParticles"
          :key="particle.id"
          class="coin-particle"
          :style="getParticleStyle(particle)"
        ></div>
      </div>
    </div>

    <!-- 结束界面 -->
    <div v-if="gameState === 'ended'" class="end-screen">
      <h1 class="title">游戏结束</h1>
      <div class="final-score">最终分数: {{ score }}</div>
      <button class="restart-btn" @click="restartGame">再来一次</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted, computed } from 'vue'

// 游戏状态
const gameState = ref('idle') // 'idle', 'playing', 'ended'
const score = ref(0)
const timeLeft = ref(30)
const activePackets = ref([])
const activeParticles = ref([])

// 动画相关
let animationId = null
let lastTime = 0
let packetTimer = null
let gameTimer = null
let packetIdCounter = 0
let particleIdCounter = 0

// 游戏配置
const GAME_DURATION = 30
const GRAVITY = 0.5
const PACKET_INTERVAL = 200
const MAX_PACKETS = 50

// 红包配置范围
const getRandomSize = () => 40 + Math.random() * 40
const getRandomSpeed = () => 2 + Math.random() * 4
const getRandomRotation = () => -30 + Math.random() * 60
const getRandomRotationSpeed = () => -2 + Math.random() * 4

// 创建红包
const createPacket = () => {
  if (activePackets.value.length >= MAX_PACKETS) return

  const size = getRandomSize()
  const screenWidth = window.innerWidth
  const x = Math.random() * (screenWidth - size)

  const packet = {
    id: packetIdCounter++,
    x: x,
    y: -size,
    size: size,
    speed: getRandomSpeed(),
    velocityY: 0,
    rotation: getRandomRotation(),
    rotationSpeed: getRandomRotationSpeed(),
    opacity: 1
  }

  activePackets.value.push(packet)
}

// 创建金币粒子
const createParticles = (x, y) => {
  const particleCount = 12
  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5
    const speed = 3 + Math.random() * 5
    const particle = {
      id: particleIdCounter++,
      x: x,
      y: y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - 3,
      size: 8 + Math.random() * 8,
      rotation: Math.random() * 360,
      rotationSpeed: -5 + Math.random() * 10,
      opacity: 1,
      lifetime: 0
    }
    activeParticles.value.push(particle)
  }
}

// 更新红包位置
const updatePackets = (deltaTime) => {
  for (let i = activePackets.value.length - 1; i >= 0; i--) {
    const packet = activePackets.value[i]
    
    // 应用重力
    packet.velocityY += GRAVITY * deltaTime * 0.06
    packet.y += (packet.speed + packet.velocityY) * deltaTime * 0.06
    
    // 旋转
    packet.rotation += packet.rotationSpeed * deltaTime * 0.06

    // 检查是否超出屏幕
    if (packet.y > window.innerHeight + packet.size) {
      activePackets.value.splice(i, 1)
    }
  }
}

// 更新粒子位置
const updateParticles = (deltaTime) => {
  for (let i = activeParticles.value.length - 1; i >= 0; i--) {
    const particle = activeParticles.value[i]
    
    // 应用重力
    particle.velocityY += GRAVITY * deltaTime * 0.06
    
    // 更新位置
    particle.x += particle.velocityX * deltaTime * 0.06
    particle.y += particle.velocityY * deltaTime * 0.06
    
    // 旋转
    particle.rotation += particle.rotationSpeed * deltaTime * 0.06
    
    // 生命周期
    particle.lifetime += deltaTime
    
    // 淡出效果
    if (particle.lifetime > 500) {
      particle.opacity = Math.max(0, 1 - (particle.lifetime - 500) / 500)
    }

    // 移除过期粒子
    if (particle.lifetime > 1000 || particle.opacity <= 0) {
      activeParticles.value.splice(i, 1)
    }
  }
}

// 动画循环
const gameLoop = (timestamp) => {
  if (lastTime === 0) {
    lastTime = timestamp
  }
  
  const deltaTime = Math.min(timestamp - lastTime, 50)
  lastTime = timestamp

  if (gameState.value === 'playing') {
    updatePackets(deltaTime)
    updateParticles(deltaTime)
    animationId = requestAnimationFrame(gameLoop)
  }
}

// 点击红包
const clickPacket = (packet, event) => {
  event.stopPropagation()
  
  // 获取红包中心位置
  const x = packet.x + packet.size / 2
  const y = packet.y + packet.size / 2

  // 创建金币粒子
  createParticles(x, y)

  // 移除红包
  const index = activePackets.value.findIndex(p => p.id === packet.id)
  if (index !== -1) {
    activePackets.value.splice(index, 1)
  }

  // 加分
  score.value++
}

// 获取红包样式
const getPacketStyle = (packet) => {
  return {
    left: `${packet.x}px`,
    top: `${packet.y}px`,
    width: `${packet.size}px`,
    height: `${packet.size * 1.3}px`,
    transform: `rotate(${packet.rotation}deg)`,
    opacity: packet.opacity
  }
}

// 获取粒子样式
const getParticleStyle = (particle) => {
  return {
    left: `${particle.x}px`,
    top: `${particle.y}px`,
    width: `${particle.size}px`,
    height: `${particle.size}px`,
    transform: `rotate(${particle.rotation}deg)`,
    opacity: particle.opacity
  }
}

// 开始游戏
const startGame = () => {
  gameState.value = 'playing'
  score.value = 0
  timeLeft.value = GAME_DURATION
  activePackets.value = []
  activeParticles.value = []
  lastTime = 0
  packetIdCounter = 0
  particleIdCounter = 0

  // 开始生成红包
  packetTimer = setInterval(() => {
    if (gameState.value === 'playing') {
      createPacket()
    }
  }, PACKET_INTERVAL)

  // 开始倒计时
  gameTimer = setInterval(() => {
    if (gameState.value === 'playing') {
      timeLeft.value--
      if (timeLeft.value <= 0) {
        endGame()
      }
    }
  }, 1000)

  // 开始动画循环
  animationId = requestAnimationFrame(gameLoop)
}

// 结束游戏
const endGame = () => {
  gameState.value = 'ended'
  
  // 清理定时器
  if (packetTimer) {
    clearInterval(packetTimer)
    packetTimer = null
  }
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }

  // 清空剩余红包和粒子
  activePackets.value = []
}

// 重新开始
const restartGame = () => {
  startGame()
}

// 组件卸载时清理
onUnmounted(() => {
  if (packetTimer) clearInterval(packetTimer)
  if (gameTimer) clearInterval(gameTimer)
  if (animationId) cancelAnimationFrame(animationId)
})
</script>

<style scoped>
.game-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

/* 开始/结束界面 */
.start-screen, .end-screen {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.title {
  font-size: 4rem;
  color: #ff6b6b;
  text-shadow: 0 0 20px rgba(255, 107, 107, 0.5);
  margin-bottom: 2rem;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.start-btn, .restart-btn {
  padding: 1rem 3rem;
  font-size: 1.5rem;
  background: linear-gradient(135deg, #ff6b6b, #ee5a5a);
  color: white;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 10px 30px rgba(255, 107, 107, 0.4);
  transition: all 0.3s ease;
}

.start-btn:hover, .restart-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(255, 107, 107, 0.5);
}

.final-score {
  font-size: 2rem;
  color: #ffd93d;
  margin-bottom: 2rem;
  text-shadow: 0 0 10px rgba(255, 217, 61, 0.5);
}

/* 游戏界面 */
.game-screen {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 信息栏 */
.info-bar {
  position: fixed;
  top: 20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 30px;
  z-index: 50;
  pointer-events: none;
}

.score, .timer {
  font-size: 1.5rem;
  color: white;
  background: rgba(0, 0, 0, 0.3);
  padding: 10px 20px;
  border-radius: 25px;
  backdrop-filter: blur(10px);
}

/* 红包容器 */
.packets-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* 红包样式 */
.red-packet {
  position: absolute;
  background: linear-gradient(180deg, #ff4757 0%, #ff3742 100%);
  border-radius: 8px;
  box-shadow: 
    0 4px 15px rgba(255, 71, 87, 0.4),
    inset 0 2px 4px rgba(255, 255, 255, 0.3);
  cursor: pointer;
  pointer-events: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: transform 0.1s ease;
  user-select: none;
}

.red-packet::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 70%;
  height: 70%;
  background: linear-gradient(135deg, #ffd93d 0%, #ffcc00 100%);
  border-radius: 50%;
  box-shadow: 
    0 2px 8px rgba(255, 217, 61, 0.5),
    inset 0 1px 3px rgba(255, 255, 255, 0.5);
  pointer-events: none;
}

.red-packet::after {
  content: '';
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translateX(-50%);
  width: 40%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #ffd93d, transparent);
}

.packet-content {
  position: relative;
  z-index: 1;
  pointer-events: none;
}

.packet-text {
  font-size: 1.2rem;
  font-weight: bold;
  color: #ff4757;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.red-packet:hover {
  transform: scale(1.1) !important;
}

.red-packet:active {
  transform: scale(0.95) !important;
}

/* 粒子容器 */
.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* 金币粒子 */
.coin-particle {
  position: absolute;
  background: linear-gradient(135deg, #ffd93d 0%, #ffcc00 50%, #ffb700 100%);
  border-radius: 50%;
  box-shadow: 
    0 2px 8px rgba(255, 217, 61, 0.6),
    inset 0 1px 3px rgba(255, 255, 255, 0.5);
  pointer-events: none;
}

.coin-particle::after {
  content: '¥';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.6rem;
  font-weight: bold;
  color: #ff8c00;
}
</style>
