<template>
  <div ref="containerRef" class="cloth-container">
    <canvas ref="canvasRef" class="cloth-canvas"></canvas>
    <div class="instructions">
      <p>轻拖拽：拉伸布料，松手回弹</p>
      <p>用力拖拽：撕开布料</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)

let gl = null
let program = null
let vertexBuffer = null
let colorBuffer = null

const CLOTH_WIDTH = 40
const CLOTH_HEIGHT = 30
const SPACING = 15
const GRAVITY = 0.5
const DAMPING = 0.98
const STIFFNESS = 0.9
const TEAR_FACTOR = 3.0

let particles = []
let springs = []
let isDragging = false
let dragParticle = null
let dragStartPos = { x: 0, y: 0 }
let dragCurrentPos = { x: 0, y: 0 }
let dragLastPos = { x: 0, y: 0 }
let dragStartTime = 0
let dragParticlesInitialPos = new Map()
let animationId = null

const MAX_SAFE_STRETCH = 2.0
const TEAR_STRETCH_THRESHOLD = 3.5
const DRAG_RADIUS = 100
const TEAR_VELOCITY_THRESHOLD = 500
const TEAR_STRETCH_ACCUMULATION = 0.1

const vertexShaderSource = `
  attribute vec2 aPosition;
  attribute vec3 aColor;
  varying vec3 vColor;
  uniform vec2 uResolution;
  
  void main() {
    vec2 clipSpace = (aPosition / uResolution) * 2.0 - 1.0;
    gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
    vColor = aColor;
  }
`

const fragmentShaderSource = `
  precision mediump float;
  varying vec3 vColor;
  
  void main() {
    gl_FragColor = vec4(vColor, 1.0);
  }
`

class Particle {
  constructor(x, y, pinned = false) {
    this.x = x
    this.y = y
    this.oldX = x
    this.oldY = y
    this.pinned = pinned
    this.mass = 1
    this.torn = false
  }

  update(dt) {
    if (this.pinned) return
    
    const vx = (this.x - this.oldX) * DAMPING
    const vy = (this.y - this.oldY) * DAMPING
    
    this.oldX = this.x
    this.oldY = this.y
    
    this.x += vx
    this.y += vy + GRAVITY
  }
}

class Spring {
  constructor(p1, p2, restLength = null) {
    this.p1 = p1
    this.p2 = p2
    this.restLength = restLength || Math.sqrt(
      Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2)
    )
    this.broken = false
    this.stretchAccumulation = 0
    this.velocity = 0
    this.lastDist = this.restLength
  }

  update(isDragging = false) {
    if (this.broken) return
    
    const dx = this.p2.x - this.p1.x
    const dy = this.p2.y - this.p1.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    
    this.velocity = dist - this.lastDist
    this.lastDist = dist
    
    const stretchRatio = dist / this.restLength
    
    if (isDragging) {
      if (stretchRatio > MAX_SAFE_STRETCH) {
        this.stretchAccumulation += (stretchRatio - MAX_SAFE_STRETCH) * TEAR_STRETCH_ACCUMULATION
      }
      
      const speed = Math.abs(this.velocity)
      if (speed > 10 && stretchRatio > MAX_SAFE_STRETCH) {
        this.stretchAccumulation += speed * 0.001
      }
      
      if (this.stretchAccumulation > 1.0 && stretchRatio > TEAR_STRETCH_THRESHOLD) {
        this.broken = true
        this.p1.torn = true
        this.p2.torn = true
        return
      }
      
      if (stretchRatio > MAX_SAFE_STRETCH) {
        const maxDist = this.restLength * MAX_SAFE_STRETCH
        const ratio = maxDist / dist
        const midX = (this.p1.x + this.p2.x) / 2
        const midY = (this.p1.y + this.p2.y) / 2
        
        if (!this.p1.pinned) {
          this.p1.x = midX - (midX - this.p1.x) * ratio
          this.p1.y = midY - (midY - this.p1.y) * ratio
        }
        
        if (!this.p2.pinned) {
          this.p2.x = midX + (this.p2.x - midX) * ratio
          this.p2.y = midY + (this.p2.y - midY) * ratio
        }
        
        return
      }
    }
    
    const diff = (dist - this.restLength) / dist
    const offsetX = dx * diff * 0.5 * STIFFNESS
    const offsetY = dy * diff * 0.5 * STIFFNESS
    
    if (!this.p1.pinned) {
      this.p1.x += offsetX
      this.p1.y += offsetY
    }
    
    if (!this.p2.pinned) {
      this.p2.x -= offsetX
      this.p2.y -= offsetY
    }
    
    if (!isDragging && this.stretchAccumulation > 0) {
      this.stretchAccumulation *= 0.95
    }
  }
}

function initGl() {
  const canvas = canvasRef.value
  gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
  
  if (!gl) {
    throw new Error('WebGL not supported')
  }
  
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource)
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource)
  
  program = createProgram(gl, vertexShader, fragmentShader)
  
  vertexBuffer = gl.createBuffer()
  colorBuffer = gl.createBuffer()
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  
  return shader
}

function createProgram(gl, vertexShader, fragmentShader) {
  const program = gl.createProgram()
  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(program))
    return null
  }
  
  return program
}

function initCloth() {
  particles = []
  springs = []
  
  const canvas = canvasRef.value
  const startX = (canvas.width - (CLOTH_WIDTH - 1) * SPACING) / 2
  const startY = 50
  
  for (let y = 0; y < CLOTH_HEIGHT; y++) {
    for (let x = 0; x < CLOTH_WIDTH; x++) {
      const pinned = y === 0 && (x % 3 === 0 || x === CLOTH_WIDTH - 1)
      const particle = new Particle(
        startX + x * SPACING,
        startY + y * SPACING,
        pinned
      )
      particles.push(particle)
    }
  }
  
  for (let y = 0; y < CLOTH_HEIGHT; y++) {
    for (let x = 0; x < CLOTH_WIDTH; x++) {
      const i = y * CLOTH_WIDTH + x
      
      if (x < CLOTH_WIDTH - 1) {
        springs.push(new Spring(particles[i], particles[i + 1]))
      }
      
      if (y < CLOTH_HEIGHT - 1) {
        springs.push(new Spring(particles[i], particles[i + CLOTH_WIDTH]))
      }
      
      if (x < CLOTH_WIDTH - 1 && y < CLOTH_HEIGHT - 1) {
        springs.push(new Spring(particles[i], particles[i + CLOTH_WIDTH + 1]))
        springs.push(new Spring(particles[i + 1], particles[i + CLOTH_WIDTH]))
      }
    }
  }
}

function updatePhysics(dt) {
  for (const particle of particles) {
    particle.update(dt)
  }
  
  for (let i = 0; i < 5; i++) {
    for (const spring of springs) {
      spring.update(isDragging)
    }
  }
}

function render() {
  const canvas = canvasRef.value
  
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.clearColor(0.1, 0.1, 0.15, 1.0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  
  gl.useProgram(program)
  
  const positionLocation = gl.getAttribLocation(program, 'aPosition')
  const colorLocation = gl.getAttribLocation(program, 'aColor')
  const resolutionLocation = gl.getUniformLocation(program, 'uResolution')
  
  gl.uniform2f(resolutionLocation, canvas.width, canvas.height)
  
  const vertices = []
  const colors = []
  
  for (const spring of springs) {
    if (spring.broken) continue
    
    vertices.push(spring.p1.x, spring.p1.y)
    vertices.push(spring.p2.x, spring.p2.y)
    
    const baseColor = [0.6, 0.8, 0.9]
    const tearColor = [0.9, 0.5, 0.4]
    
    if (spring.p1.torn || spring.p2.torn) {
      colors.push(...tearColor, ...tearColor)
    } else {
      colors.push(...baseColor, ...baseColor)
    }
  }
  
  for (const particle of particles) {
    const size = particle.pinned ? 3 : (particle.torn ? 2 : 1)
    const color = particle.pinned ? [1.0, 1.0, 0.8] : 
                  particle.torn ? [0.9, 0.6, 0.5] : [0.7, 0.85, 0.95]
    
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2
      vertices.push(
        particle.x + Math.cos(angle) * size,
        particle.y + Math.sin(angle) * size
      )
      colors.push(...color)
    }
  }
  
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(positionLocation)
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)
  
  gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(colorLocation)
  gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 0, 0)
  
  gl.drawArrays(gl.LINES, 0, vertices.length / 2)
}

function animate() {
  updatePhysics(1)
  render()
  animationId = requestAnimationFrame(animate)
}

function getMousePos(e) {
  const canvas = canvasRef.value
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  }
}

function findNearestParticle(pos) {
  let nearest = null
  let minDist = 50
  
  for (const particle of particles) {
    const dx = particle.x - pos.x
    const dy = particle.y - pos.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    
    if (dist < minDist) {
      minDist = dist
      nearest = particle
    }
  }
  
  return nearest
}

function handleMouseDown(e) {
  const pos = getMousePos(e)
  const particle = findNearestParticle(pos)
  
  if (particle && !particle.pinned) {
    isDragging = true
    dragParticle = particle
    dragStartPos = { ...pos }
    dragCurrentPos = { ...pos }
    dragLastPos = { ...pos }
    dragStartTime = Date.now()
    
    dragParticlesInitialPos.clear()
    for (const p of particles) {
      const dx = p.x - pos.x
      const dy = p.y - pos.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      
      if (dist < DRAG_RADIUS) {
        dragParticlesInitialPos.set(p, { x: p.x, y: p.y, oldX: p.oldX, oldY: p.oldY })
      }
    }
  }
}

function handleMouseMove(e) {
  if (!isDragging) return
  
  const pos = getMousePos(e)
  dragLastPos = { ...dragCurrentPos }
  dragCurrentPos = { ...pos }
  
  const totalDx = pos.x - dragStartPos.x
  const totalDy = pos.y - dragStartPos.y
  const totalDist = Math.sqrt(totalDx * totalDx + totalDy * totalDy)
  
  const moveDx = pos.x - dragLastPos.x
  const moveDy = pos.y - dragLastPos.y
  const moveSpeed = Math.sqrt(moveDx * moveDx + moveDy * moveDy)
  
  if (totalDist < 1) return
  
  for (const [particle, initialPos] of dragParticlesInitialPos) {
    if (particle.pinned) continue
    
    const pdx = particle.x - dragStartPos.x
    const pdy = particle.y - dragStartPos.y
    const initialDistFromCenter = Math.sqrt(pdx * pdx + pdy * pdy)
    
    if (initialDistFromCenter >= DRAG_RADIUS) continue
    
    const influence = Math.pow(1 - (initialDistFromCenter / DRAG_RADIUS), 1.5)
    const springyness = 0.3
    
    const targetX = initialPos.x + totalDx * influence * springyness
    const targetY = initialPos.y + totalDy * influence * springyness
    
    const velocityScale = Math.min(moveSpeed / 50, 1.5)
    const xVel = (targetX - particle.x) * (0.3 + velocityScale * 0.3)
    const yVel = (targetY - particle.y) * (0.3 + velocityScale * 0.3)
    
    particle.oldX = particle.x - xVel * 0.5
    particle.oldY = particle.y - yVel * 0.5
    particle.x += xVel
    particle.y += yVel
  }
}

function handleMouseUp() {
  isDragging = false
  dragParticle = null
  dragParticlesInitialPos.clear()
}

function handleTouchStart(e) {
  e.preventDefault()
  const touch = e.touches[0]
  handleMouseDown({ clientX: touch.clientX, clientY: touch.clientY })
}

function handleTouchMove(e) {
  e.preventDefault()
  const touch = e.touches[0]
  handleMouseMove({ clientX: touch.clientX, clientY: touch.clientY })
}

function handleTouchEnd() {
  handleMouseUp()
}

function resize() {
  const container = containerRef.value
  const canvas = canvasRef.value
  
  canvas.width = container.clientWidth
  canvas.height = container.clientHeight
  
  initCloth()
}

onMounted(() => {
  const canvas = canvasRef.value
  initGl()
  resize()
  
  canvas.addEventListener('mousedown', handleMouseDown)
  canvas.addEventListener('mousemove', handleMouseMove)
  canvas.addEventListener('mouseup', handleMouseUp)
  canvas.addEventListener('mouseleave', handleMouseUp)
  
  canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
  canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
  canvas.addEventListener('touchend', handleTouchEnd)
  
  window.addEventListener('resize', resize)
  
  animate()
})

onUnmounted(() => {
  const canvas = canvasRef.value
  
  canvas.removeEventListener('mousedown', handleMouseDown)
  canvas.removeEventListener('mousemove', handleMouseMove)
  canvas.removeEventListener('mouseup', handleMouseUp)
  canvas.removeEventListener('mouseleave', handleMouseUp)
  
  canvas.removeEventListener('touchstart', handleTouchStart)
  canvas.removeEventListener('touchmove', handleTouchMove)
  canvas.removeEventListener('touchend', handleTouchEnd)
  
  window.removeEventListener('resize', resize)
  
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<style scoped>
.cloth-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.cloth-canvas {
  width: 100%;
  height: 100%;
  display: block;
  cursor: grab;
}

.cloth-canvas:active {
  cursor: grabbing;
}

.instructions {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  text-align: center;
  pointer-events: none;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.instructions p {
  margin: 4px 0;
}
</style>
