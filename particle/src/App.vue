<template>
  <div class="particle-container">
    <canvas
      ref="canvas"
      @click="handleCanvasClick"
      @mousemove="handleCanvasMouseMove"
    ></canvas>
    <div class="controls">
      <div class="control-group">
        <label>粒子数量: {{ particleCount }}</label>
        <input
          type="range"
          v-model.number="particleCount"
          min="100"
          max="5000"
          step="100"
          @change="updateParticleCount"
        />
      </div>
      <div class="control-group">
        <label>粒子速度: {{ particleSpeed }}</label>
        <input
          type="range"
          v-model.number="particleSpeed"
          min="0.5"
          max="5"
          step="0.1"
        />
      </div>
      <div class="control-group">
        <label>障碍物半径: {{ obstacleRadius }}</label>
        <input
          type="range"
          v-model.number="obstacleRadius"
          min="20"
          max="150"
          step="5"
        />
      </div>
      <div class="control-group">
        <label>显示方向向量: </label>
        <input type="checkbox" v-model="showDirection" />
      </div>
      <button @click="resetParticles">重置粒子</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'

const canvas = ref(null)
let ctx = null
let animationId = null
let particles = []

// 配置参数
const particleCount = ref(2000)
const particleSpeed = ref(2)
const obstacleRadius = ref(80)
const showDirection = ref(true)

// 障碍物位置
const obstacle = ref({ x: 0, y: 0 })

// Canvas尺寸
let canvasWidth = 0
let canvasHeight = 0

// 粒子类
class Particle {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.vx = Math.random() * 0.5 + 0.5 // 初始速度偏向右
    this.vy = (Math.random() - 0.5) * 0.5
    this.radius = 3
    this.baseColor = 'rgba(59, 130, 246, 0.8)' // 蓝色
  }

  // 重置粒子到左侧
  reset() {
    this.x = -this.radius
    this.y = Math.random() * canvasHeight
    this.vx = Math.random() * 0.5 + 0.5
    this.vy = (Math.random() - 0.5) * 0.5
  }

  // 检测与障碍物的距离
  getDistanceToObstacle() {
    const dx = this.x - obstacle.value.x
    const dy = this.y - obstacle.value.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  // 更新粒子位置和速度
  update() {
    // 基本向右的速度（显式转换为数值，双重保障）
    const baseSpeed = Number(particleSpeed.value)
    
    // 障碍物半径（显式转换为数值，双重保障）
    const obstacleR = Number(obstacleRadius.value)

    // 计算与障碍物的距离和方向
    const dx = this.x - obstacle.value.x
    const dy = this.y - obstacle.value.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < obstacleR + 50) {
      // 粒子接近障碍物，应用绕行力
      const angle = Math.atan2(dy, dx)
      
      // 计算排斥力 - 与距离成反比
      const force = Math.pow(1 - distance / (obstacleR + 50), 2) * 5
      
      // 根据粒子在障碍物的上下位置决定绕行方向
      // 下方的粒子向下绕行，上方的粒子向上绕行
      const sideForce = dy > 0 ? 1 : -1
      
      // 应用力到速度
      this.vx += Math.cos(angle) * force
      this.vy += Math.sin(angle) * force + sideForce * force * 0.3
      
      // 限制速度
      const maxSpeed = baseSpeed * 3
      const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
      if (currentSpeed > maxSpeed) {
        this.vx = (this.vx / currentSpeed) * maxSpeed
        this.vy = (this.vy / currentSpeed) * maxSpeed
      }
    } else {
      // 远离障碍物时，逐渐恢复到基本向右的流动
      this.vx += (baseSpeed - this.vx) * 0.02
      this.vy += (0 - this.vy) * 0.01
    }

    // 更新位置
    this.x += this.vx
    this.y += this.vy

    // 边界检测 - 超出右侧边界则重置到左侧
    if (this.x > canvasWidth + this.radius) {
      this.reset()
    }

    // 上下边界 - 反弹
    if (this.y < this.radius) {
      this.y = this.radius
      this.vy = Math.abs(this.vy)
    } else if (this.y > canvasHeight - this.radius) {
      this.y = canvasHeight - this.radius
      this.vy = -Math.abs(this.vy)
    }
  }

  // 绘制粒子
  draw(ctx) {
    // 绘制粒子
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = this.baseColor
    ctx.fill()

    // 绘制方向向量
    if (showDirection.value) {
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
      if (speed > 0.1) {
        const dirX = (this.vx / speed) * 10
        const dirY = (this.vy / speed) * 10
        
        ctx.beginPath()
        ctx.moveTo(this.x, this.y)
        ctx.lineTo(this.x + dirX, this.y + dirY)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
  }
}

// 初始化粒子系统
const initParticles = () => {
  particles = []
  for (let i = 0; i < particleCount.value; i++) {
    const x = Math.random() * canvasWidth
    const y = Math.random() * canvasHeight
    particles.push(new Particle(x, y))
  }
}

// 更新粒子数量
const updateParticleCount = () => {
  const currentCount = particles.length
  const targetCount = particleCount.value

  if (currentCount < targetCount) {
    // 添加更多粒子
    for (let i = currentCount; i < targetCount; i++) {
      const x = Math.random() * canvasWidth
      const y = Math.random() * canvasHeight
      particles.push(new Particle(x, y))
    }
  } else if (currentCount > targetCount) {
    // 减少粒子
    particles = particles.slice(0, targetCount)
  }
}

// 重置粒子
const resetParticles = () => {
  initParticles()
}

// 处理Canvas点击 - 可以移动障碍物
const handleCanvasClick = (event) => {
  const rect = canvas.value.getBoundingClientRect()
  const scaleX = canvasWidth / rect.width
  const scaleY = canvasHeight / rect.height
  
  obstacle.value.x = (event.clientX - rect.left) * scaleX
  obstacle.value.y = (event.clientY - rect.top) * scaleY
}

// 处理鼠标移动 - 可以预览障碍物位置
const handleCanvasMouseMove = (event) => {
  // 可以在这里添加预览功能
}

// 绘制障碍物
const drawObstacle = (ctx) => {
  // 显式转换为数值，双重保障
  const obstacleR = Number(obstacleRadius.value)
  
  // 绘制障碍物边界（半透明蓝色圆环）
  ctx.beginPath()
  ctx.arc(obstacle.value.x, obstacle.value.y, obstacleR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)'
  ctx.lineWidth = 3
  ctx.stroke()

  // 绘制障碍物内部（半透明填充）
  ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'
  ctx.fill()

  // 绘制障碍物影响区域（更淡的圆环）
  ctx.beginPath()
  ctx.arc(obstacle.value.x, obstacle.value.y, obstacleR + 50, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)'
  ctx.lineWidth = 1
  ctx.stroke()

  // 绘制障碍物中心
  ctx.beginPath()
  ctx.arc(obstacle.value.x, obstacle.value.y, 3, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(59, 130, 246, 0.9)'
  ctx.fill()
}

// 动画循环
const animate = () => {
  try {
    // 清除画布 - 使用半透明黑色创建轨迹效果
    ctx.fillStyle = 'rgba(15, 23, 42, 0.15)'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 更新和绘制所有粒子
    for (const particle of particles) {
      particle.update()
      particle.draw(ctx)
    }

    // 绘制障碍物（最后绘制，确保在粒子上方）
    drawObstacle(ctx)
  } catch (error) {
    console.error('动画帧执行错误:', error)
  }

  // 继续动画（即使出错也要继续下一帧）
  animationId = requestAnimationFrame(animate)
}

// 调整Canvas尺寸
const resizeCanvas = () => {
  if (!canvas.value) return
  
  const container = canvas.value.parentElement
  canvasWidth = container.clientWidth
  canvasHeight = container.clientHeight - 100 // 减去控制区域高度
  
  canvas.value.width = canvasWidth
  canvas.value.height = canvasHeight
  
  // 更新障碍物位置到中心
  obstacle.value.x = canvasWidth / 2
  obstacle.value.y = canvasHeight / 2
}

// 监听窗口大小变化
const handleResize = () => {
  resizeCanvas()
}

// 组件挂载时初始化
onMounted(() => {
  ctx = canvas.value.getContext('2d')
  resizeCanvas()
  initParticles()
  
  // 初始填充画布
  ctx.fillStyle = '#0f172a' // 深蓝黑色背景
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  
  // 开始动画
  animate()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.particle-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #0f172a;
  overflow: hidden;
}

canvas {
  flex: 1;
  cursor: crosshair;
  display: block;
}

.controls {
  height: 100px;
  background-color: rgba(30, 41, 59, 0.9);
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 30px;
  color: white;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.control-group label {
  font-size: 14px;
  color: #94a3b8;
  margin-bottom: 5px;
}

input[type="range"] {
  width: 150px;
  height: 6px;
  border-radius: 3px;
  background: #475569;
  outline: none;
  -webkit-appearance: none;
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  border: 2px solid #60a5fa;
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.4);
}

input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #3b82f6;
}

button {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);
}

button:hover {
  background-color: #2563eb;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
  transform: translateY(-1px);
}

button:active {
  transform: translateY(0);
}
</style>
