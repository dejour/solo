<template>
  <div class="game-container" ref="gameContainer">
    <div class="game-header">
      <div class="score">
        <span class="score-label">得分：</span>
        <span class="score-value">{{ score }}</span>
      </div>
      <div class="timer">
        <span class="timer-label">倒计时：</span>
        <span class="timer-value">{{ timeLeft }}s</span>
      </div>
    </div>

    <div class="game-area" @click="handleGameAreaClick">
      <div
        v-for="packet in redPackets"
        :key="packet.id"
        class="red-packet"
        :style="getRedPacketStyle(packet)"
        @click.stop="handlePacketClick(packet)"
      >
        <div class="red-packet-inner">
          <div class="red-packet-coin"></div>
          <div class="red-packet-text">开</div>
        </div>
      </div>

      <div
        v-for="particle in particles"
        :key="particle.id"
        class="coin-particle"
        :style="getParticleStyle(particle)"
      >
        <div class="coin-icon">¥</div>
      </div>
    </div>

    <div v-if="gameState === 'idle'" class="game-overlay">
      <button class="start-btn" @click="startGame">开始红包雨</button>
    </div>

    <div v-if="gameState === 'ended'" class="game-overlay">
      <div class="game-result">
        <h2>游戏结束</h2>
        <p class="final-score">
          最终得分：<span class="score-number">{{ score }}</span>
        </p>
        <button class="restart-btn" @click="restartGame">再来一次</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'

const gameContainer = ref(null)
const gameState = ref('idle')
const score = ref(0)
const timeLeft = ref(30)
const redPackets = ref([])
const particles = ref([])

let animationFrameId = null
let spawnIntervalId = null
let timerIntervalId = null
let lastTime = 0
let idCounter = 0

const GAME_DURATION = 30
const SPAWN_INTERVAL = 400
const GRAVITY = 0.12
const MIN_VELOCITY_Y = 0.8
const MAX_VELOCITY_Y = 2.5
const MIN_SIZE = 50
const MAX_SIZE = 80

const generateId = () => ++idCounter

const random = (min, max) => Math.random() * (max - min) + min

const spawnRedPacket = () => {
  const size = random(MIN_SIZE, MAX_SIZE)
  const containerWidth = window.innerWidth
  
  redPackets.value.push({
    id: generateId(),
    x: random(size, containerWidth - size),
    y: -size,
    size,
    velocityY: random(MIN_VELOCITY_Y, MAX_VELOCITY_Y),
    velocityX: random(-0.3, 0.3),
    rotation: random(0, 360),
    rotationSpeed: random(-0.8, 0.8)
  })
}

const createParticles = (x, y, size) => {
  const particleCount = Math.floor(random(8, 15))
  const newParticles = []

  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.PI * 2 * i) / particleCount + random(-0.3, 0.3)
    const speed = random(3, 8)
    newParticles.push({
      id: generateId(),
      x: x + size / 2,
      y: y + size / 2,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - 2,
      size: random(8, 16),
      rotation: random(0, 360),
      rotationSpeed: random(-5, 5),
      opacity: 1,
      life: 1
    })
  }

  particles.value.push(...newParticles)
}

const update = (deltaTime) => {
  const dt = deltaTime / 16

  redPackets.value.forEach(packet => {
    packet.velocityY += GRAVITY * dt
    packet.y += packet.velocityY * dt
    packet.x += packet.velocityX * dt
    packet.rotation += packet.rotationSpeed * dt
  })

  redPackets.value = redPackets.value.filter(packet => {
    return packet.y < window.innerHeight + packet.size
  })

  particles.value.forEach(particle => {
    particle.velocityY += GRAVITY * dt
    particle.x += particle.velocityX * dt
    particle.y += particle.velocityY * dt
    particle.rotation += particle.rotationSpeed * dt
    particle.life -= 0.015 * dt
    particle.opacity = Math.max(0, particle.life)
  })

  particles.value = particles.value.filter(particle => {
    return particle.life > 0
  })
}

const animate = (currentTime) => {
  if (lastTime !== 0) {
    const deltaTime = currentTime - lastTime
    update(deltaTime)
  }
  lastTime = currentTime
  animationFrameId = requestAnimationFrame(animate)
}

const startGame = () => {
  gameState.value = 'playing'
  score.value = 0
  timeLeft.value = GAME_DURATION
  redPackets.value = []
  particles.value = []
  lastTime = 0

  animationFrameId = requestAnimationFrame(animate)

  spawnIntervalId = setInterval(() => {
    if (gameState.value === 'playing') {
      spawnRedPacket()
    }
  }, SPAWN_INTERVAL)

  timerIntervalId = setInterval(() => {
    if (gameState.value === 'playing') {
      timeLeft.value--
      if (timeLeft.value <= 0) {
        endGame()
      }
    }
  }, 1000)
}

const endGame = () => {
  gameState.value = 'ended'
  
  if (spawnIntervalId) {
    clearInterval(spawnIntervalId)
    spawnIntervalId = null
  }
  
  if (timerIntervalId) {
    clearInterval(timerIntervalId)
    timerIntervalId = null
  }
  
  redPackets.value = []
}

const restartGame = () => {
  gameState.value = 'idle'
}

const handlePacketClick = (packet) => {
  if (gameState.value !== 'playing') return

  createParticles(packet.x, packet.y, packet.size)

  redPackets.value = redPackets.value.filter(p => p.id !== packet.id)

  score.value++
}

const handleGameAreaClick = (e) => {
}

const getRedPacketStyle = (packet) => {
  return {
    left: `${packet.x}px`,
    top: `${packet.y}px`,
    width: `${packet.size}px`,
    height: `${packet.size * 1.5}px`,
    transform: `rotate(${packet.rotation}deg)`
  }
}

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

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  if (spawnIntervalId) {
    clearInterval(spawnIntervalId)
  }
  if (timerIntervalId) {
    clearInterval(timerIntervalId)
  }
})
</script>

<style scoped>
.game-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  overflow: hidden;
}

.game-header {
  position: absolute;
  top: 20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 100;
  pointer-events: none;
}

.score, .timer {
  background: rgba(0, 0, 0, 0.6);
  padding: 10px 20px;
  border-radius: 25px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-label, .timer-label {
  color: #fff;
  font-size: 14px;
  opacity: 0.8;
}

.score-value {
  color: #ffd700;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.timer-value {
  color: #ff6b6b;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(255, 107, 107, 0.5);
}

.game-area {
  width: 100%;
  height: 100%;
  position: relative;
}

.red-packet {
  position: absolute;
  cursor: pointer;
  z-index: 10;
  pointer-events: auto;
  transform-origin: center center;
}

.red-packet:hover .red-packet-inner {
  filter: brightness(1.2);
}

.red-packet:active .red-packet-inner {
  transform: scale(0.92);
  box-shadow: 0 2px 8px rgba(255, 71, 87, 0.6);
}

.red-packet:active .red-packet-inner::after {
  opacity: 1;
}

.red-packet-inner {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #ff4757 0%, #ff3838 50%, #e84393 100%);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 
    0 4px 15px rgba(255, 71, 87, 0.4),
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
  transition: transform 0.15s ease-out, filter 0.15s ease-out, box-shadow 0.15s ease-out;
  transform-origin: center center;
}

.red-packet-inner::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 40%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 60%
  );
  transform: rotate(45deg);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.red-packet-inner::before {
  content: '';
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #ffd700, transparent);
}

.red-packet-coin {
  width: 40%;
  height: 25%;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%);
  border-radius: 50%;
  box-shadow: 
    0 2px 8px rgba(255, 215, 0, 0.6),
    inset 0 -2px 4px rgba(0, 0, 0, 0.2);
  margin-bottom: 5px;
}

.red-packet-text {
  color: #ffd700;
  font-size: 16px;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(255, 215, 0, 0.8);
  margin-top: 8px;
}

.coin-particle {
  position: absolute;
  pointer-events: none;
  z-index: 20;
  will-change: transform, top, left, opacity;
}

.coin-icon {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b8860b;
  font-size: 10px;
  font-weight: bold;
  box-shadow: 
    0 2px 8px rgba(255, 215, 0, 0.8),
    inset 0 -1px 2px rgba(0, 0, 0, 0.3);
}

.game-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.start-btn, .restart-btn {
  padding: 15px 50px;
  font-size: 20px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #ff4757 0%, #ff6b81 100%);
  border: none;
  border-radius: 30px;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(255, 71, 87, 0.5);
  transition: all 0.3s ease;
}

.start-btn:hover, .restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(255, 71, 87, 0.6);
}

.start-btn:active, .restart-btn:active {
  transform: translateY(0);
}

.game-result {
  text-align: center;
  color: #fff;
}

.game-result h2 {
  font-size: 36px;
  margin-bottom: 20px;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.final-score {
  font-size: 24px;
  margin-bottom: 30px;
}

.score-number {
  color: #ffd700;
  font-size: 48px;
  font-weight: bold;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
}
</style>
