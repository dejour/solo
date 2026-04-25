<template>
  <div class="container" ref="containerRef">
    <canvas ref="canvasRef" :width="canvasWidth" :height="canvasHeight"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const containerRef = ref(null)
const canvasRef = ref(null)
const canvasWidth = ref(window.innerWidth)
const canvasHeight = ref(window.innerHeight)

const balls = []
const BALL_COUNT = 15
const GRAVITY = 0.3
const FRICTION = 0.99
const BOUNCE = 0.8
const REST_THRESHOLD = 0.1
const REPEL_FORCE = 500
const REPEL_RADIUS = 150

let animationId = null
let mousePos = { x: null, y: null, isPressed: false }

const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
  '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA',
  '#F1948A', '#85C1E9', '#D7BDE2', '#A9CCE3', '#A3E4D7'
]

class Ball {
  constructor(x, y, radius, color, vx = 0, vy = 0) {
    this.x = x
    this.y = y
    this.radius = radius
    this.color = color
    this.vx = vx
    this.vy = vy
    this.mass = radius * radius
    this.isResting = false
  }

  update(width, height, allBalls) {
    if (this.isResting) return

    this.vy += GRAVITY
    this.vx *= FRICTION
    this.vy *= FRICTION

    this.x += this.vx
    this.y += this.vy

    this.checkBoundaryCollision(width, height)
    this.checkResting(height)
  }

  checkBoundaryCollision(width, height) {
    if (this.x - this.radius < 0) {
      this.x = this.radius
      this.vx = -this.vx * BOUNCE
    }
    if (this.x + this.radius > width) {
      this.x = width - this.radius
      this.vx = -this.vx * BOUNCE
    }
    if (this.y - this.radius < 0) {
      this.y = this.radius
      this.vy = -this.vy * BOUNCE
    }
    if (this.y + this.radius > height) {
      this.y = height - this.radius
      this.vy = -this.vy * BOUNCE
    }
  }

  checkResting(height) {
    const isOnGround = this.y + this.radius >= height - 1
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
    if (isOnGround && speed < REST_THRESHOLD) {
      this.isResting = true
      this.vx = 0
      this.vy = 0
    }
  }

  applyForce(fx, fy) {
    this.vx += fx
    this.vy += fy
    this.isResting = false
  }

  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.fill()
    ctx.closePath()

    ctx.beginPath()
    ctx.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.2, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.fill()
    ctx.closePath()
  }
}

const initBalls = () => {
  balls.length = 0
  const minRadius = Math.min(canvasWidth.value, canvasHeight.value) * 0.02
  const maxRadius = Math.min(canvasWidth.value, canvasHeight.value) * 0.05

  for (let i = 0; i < BALL_COUNT; i++) {
    const radius = minRadius + Math.random() * (maxRadius - minRadius)
    const x = radius + Math.random() * (canvasWidth.value - radius * 2)
    const y = -radius * 2 - Math.random() * 200
    const vx = (Math.random() - 0.5) * 4
    const vy = 2 + Math.random() * 3
    const color = colors[i % colors.length]

    balls.push(new Ball(x, y, radius, color, vx, vy))
  }
}

const checkBallCollision = (ball1, ball2) => {
  const dx = ball2.x - ball1.x
  const dy = ball2.y - ball1.y
  const distance = Math.sqrt(dx * dx + dy * dy)
  const minDist = ball1.radius + ball2.radius

  if (distance < minDist) {
    const angle = Math.atan2(dy, dx)
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)

    const vx1 = ball1.vx * cos + ball1.vy * sin
    const vy1 = ball1.vy * cos - ball1.vx * sin
    const vx2 = ball2.vx * cos + ball2.vy * sin
    const vy2 = ball2.vy * cos - ball2.vx * sin

    const m1 = ball1.mass
    const m2 = ball2.mass
    const vx1Final = ((m1 - m2) * vx1 + 2 * m2 * vx2) / (m1 + m2)
    const vx2Final = ((m2 - m1) * vx2 + 2 * m1 * vx1) / (m1 + m2)

    ball1.vx = vx1Final * cos - vy1 * sin
    ball1.vy = vy1 * cos + vx1Final * sin
    ball2.vx = vx2Final * cos - vy2 * sin
    ball2.vy = vy2 * cos + vx2Final * sin

    ball1.vx *= BOUNCE
    ball1.vy *= BOUNCE
    ball2.vx *= BOUNCE
    ball2.vy *= BOUNCE

    const overlap = minDist - distance
    const separateX = (overlap / 2 + 1) * Math.cos(angle)
    const separateY = (overlap / 2 + 1) * Math.sin(angle)
    ball1.x -= separateX
    ball1.y -= separateY
    ball2.x += separateX
    ball2.y += separateY

    ball1.isResting = false
    ball2.isResting = false
  }
}

const applyMouseRepel = () => {
  if (!mousePos.isPressed || mousePos.x === null || mousePos.y === null) return

  balls.forEach(ball => {
    const dx = ball.x - mousePos.x
    const dy = ball.y - mousePos.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < REPEL_RADIUS && distance > 0) {
      const force = (REPEL_FORCE / (distance * distance)) * ball.radius
      const angle = Math.atan2(dy, dx)
      const fx = Math.cos(angle) * force
      const fy = Math.sin(angle) * force
      ball.applyForce(fx, fy)
    }
  })
}

const animate = () => {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  const width = canvasWidth.value
  const height = canvasHeight.value

  ctx.fillStyle = '#1a1a2e'
  ctx.fillRect(0, 0, width, height)

  applyMouseRepel()

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      checkBallCollision(balls[i], balls[j])
    }
  }

  balls.forEach(ball => {
    ball.update(width, height, balls)
    ball.draw(ctx)
  })

  animationId = requestAnimationFrame(animate)
}

const handleResize = () => {
  canvasWidth.value = window.innerWidth
  canvasHeight.value = window.innerHeight
}

const handleMouseDown = (e) => {
  mousePos.isPressed = true
  updateMousePos(e)
}

const handleMouseMove = (e) => {
  if (mousePos.isPressed) {
    updateMousePos(e)
  }
}

const handleMouseUp = () => {
  mousePos.isPressed = false
  mousePos.x = null
  mousePos.y = null
}

const updateMousePos = (e) => {
  const canvas = canvasRef.value
  if (!canvas) return

  const rect = canvas.getBoundingClientRect()
  mousePos.x = e.clientX - rect.left
  mousePos.y = e.clientY - rect.top
}

const handleTouchStart = (e) => {
  e.preventDefault()
  const touch = e.touches[0]
  mousePos.isPressed = true
  updateTouchPos(touch)
}

const handleTouchMove = (e) => {
  e.preventDefault()
  if (mousePos.isPressed) {
    const touch = e.touches[0]
    updateTouchPos(touch)
  }
}

const handleTouchEnd = () => {
  mousePos.isPressed = false
  mousePos.x = null
  mousePos.y = null
}

const updateTouchPos = (touch) => {
  const canvas = canvasRef.value
  if (!canvas) return

  const rect = canvas.getBoundingClientRect()
  mousePos.x = touch.clientX - rect.left
  mousePos.y = touch.clientY - rect.top
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  initBalls()
  animate()

  const canvas = canvasRef.value
  if (canvas) {
    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mouseleave', handleMouseUp)
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    canvas.addEventListener('touchend', handleTouchEnd)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }

  const canvas = canvasRef.value
  if (canvas) {
    canvas.removeEventListener('mousedown', handleMouseDown)
    canvas.removeEventListener('mousemove', handleMouseMove)
    canvas.removeEventListener('mouseup', handleMouseUp)
    canvas.removeEventListener('mouseleave', handleMouseUp)
    canvas.removeEventListener('touchstart', handleTouchStart)
    canvas.removeEventListener('touchmove', handleTouchMove)
    canvas.removeEventListener('touchend', handleTouchEnd)
  }
})
</script>

<style scoped>
.container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
}

canvas {
  display: block;
  cursor: crosshair;
}
</style>
