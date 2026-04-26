<template>
  <div class="app-container">
    <div class="canvas-container" ref="canvasContainer"></div>
    <div class="controls">
      <button 
        class="start-btn" 
        @click="startSpin" 
        :disabled="isSpinning"
        :class="{ 'btn-disabled': isSpinning }"
      >
        {{ isSpinning ? '旋转中...' : '开始抽奖' }}
      </button>
    </div>
    
    <div v-if="showResult" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h2 class="modal-title">🎉 恭喜中奖</h2>
        <div class="prize-display">
          <div class="prize-icon">{{ currentPrize?.icon }}</div>
          <div class="prize-name">{{ currentPrize?.name }}</div>
        </div>
        <button class="close-btn" @click="closeModal">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

const canvasContainer = ref(null)
const isSpinning = ref(false)
const showResult = ref(false)
const currentPrize = ref(null)

const prizes = [
  { name: '特等奖', icon: '🏆', color: '#FFD700' },
  { name: '一等奖', icon: '💎', color: '#FF6B6B' },
  { name: '二等奖', icon: '🎁', color: '#4ECDC4' },
  { name: '三等奖', icon: '🎪', color: '#45B7D1' },
  { name: '四等奖', icon: '🎯', color: '#F9CA24' },
  { name: '五等奖', icon: '🎨', color: '#6C5CE7' },
  { name: '六等奖', icon: '🎵', color: '#FD79A8' },
  { name: '谢谢参与', icon: '😅', color: '#636E72' }
]

const SECTOR_COUNT = prizes.length
const SECTOR_ANGLE = (Math.PI * 2) / SECTOR_COUNT
const WHEEL_RADIUS = 8

let scene = null
let camera = null
let renderer = null
let wheelGroup = null
let animationId = null

let currentRotation = 0
let spinAnimationId = null

function createScene() {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a1a)
  
  const width = canvasContainer.value.clientWidth
  const height = canvasContainer.value.clientHeight
  
  camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000)
  camera.position.set(0, 0, 22)
  camera.lookAt(0, 0, 0)
  
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  canvasContainer.value.appendChild(renderer.domElement)
}

function createLights() {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)
  
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2)
  mainLight.position.set(0, 5, 15)
  mainLight.castShadow = true
  mainLight.shadow.mapSize.width = 2048
  mainLight.shadow.mapSize.height = 2048
  mainLight.shadow.camera.near = 0.5
  mainLight.shadow.camera.far = 50
  mainLight.shadow.camera.left = -15
  mainLight.shadow.camera.right = 15
  mainLight.shadow.camera.top = 15
  mainLight.shadow.camera.bottom = -15
  scene.add(mainLight)
  
  const fillLight = new THREE.DirectionalLight(0x6699ff, 0.4)
  fillLight.position.set(-8, -3, 10)
  scene.add(fillLight)
  
  const rimLight = new THREE.DirectionalLight(0xff9966, 0.3)
  rimLight.position.set(8, 3, -10)
  scene.add(rimLight)
}

function createWheelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  
  const centerX = 512
  const centerY = 512
  const radius = 480
  
  for (let i = 0; i < SECTOR_COUNT; i++) {
    const startAngle = (i * SECTOR_ANGLE) - Math.PI / 2
    const endAngle = ((i + 1) * SECTOR_ANGLE) - Math.PI / 2
    
    ctx.beginPath()
    ctx.moveTo(centerX, centerY)
    ctx.arc(centerX, centerY, radius, startAngle, endAngle)
    ctx.closePath()
    
    ctx.fillStyle = prizes[i].color
    ctx.fill()
    
    ctx.strokeStyle = '#0a0a1a'
    ctx.lineWidth = 6
    ctx.stroke()
  }
  
  ctx.beginPath()
  ctx.arc(centerX, centerY, 120, 0, Math.PI * 2)
  ctx.fillStyle = '#1a1a2e'
  ctx.fill()
  ctx.strokeStyle = '#333'
  ctx.lineWidth = 8
  ctx.stroke()
  
  ctx.beginPath()
  ctx.arc(centerX, centerY, 60, 0, Math.PI * 2)
  const gradient = ctx.createRadialGradient(centerX - 15, centerY - 15, 0, centerX, centerY, 60)
  gradient.addColorStop(0, '#FFD700')
  gradient.addColorStop(0.7, '#B8860B')
  gradient.addColorStop(1, '#8B6914')
  ctx.fillStyle = gradient
  ctx.fill()
  
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function createWheel() {
  wheelGroup = new THREE.Group()
  
  const wheelTexture = createWheelTexture()
  const wheelThickness = 1.0
  
  const wheelGeometry = new THREE.CylinderGeometry(
    WHEEL_RADIUS, WHEEL_RADIUS, wheelThickness, 64, 1, false
  )
  
  const wheelMaterial = new THREE.MeshStandardMaterial({
    map: wheelTexture,
    metalness: 0.15,
    roughness: 0.7,
    side: THREE.DoubleSide
  })
  
  const wheelMesh = new THREE.Mesh(wheelGeometry, wheelMaterial)
  wheelMesh.rotation.x = Math.PI / 2
  wheelMesh.castShadow = true
  wheelMesh.receiveShadow = true
  wheelGroup.add(wheelMesh)
  
  const edgeGeometry = new THREE.TorusGeometry(WHEEL_RADIUS, 0.2, 24, 128)
  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0xffd700,
    emissiveIntensity: 0.15
  })
  const edgeMesh = new THREE.Mesh(edgeGeometry, edgeMaterial)
  edgeMesh.rotation.x = Math.PI / 2
  edgeMesh.position.z = wheelThickness / 2
  edgeMesh.castShadow = true
  wheelGroup.add(edgeMesh)
  
  const backGeometry = new THREE.CircleGeometry(WHEEL_RADIUS + 0.3, 64)
  const backMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    metalness: 0.1,
    roughness: 0.9,
    side: THREE.DoubleSide
  })
  const backMesh = new THREE.Mesh(backGeometry, backMaterial)
  backMesh.rotation.x = Math.PI
  backMesh.position.z = -wheelThickness / 2 - 0.15
  wheelGroup.add(backMesh)
  
  const centerKnobGeometry = new THREE.CylinderGeometry(1.5, 1.5, wheelThickness + 0.3, 32)
  const centerKnobMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    metalness: 0.5,
    roughness: 0.4
  })
  const centerKnob = new THREE.Mesh(centerKnobGeometry, centerKnobMaterial)
  centerKnob.rotation.x = Math.PI / 2
  centerKnob.castShadow = true
  wheelGroup.add(centerKnob)
  
  const goldCapGeometry = new THREE.CylinderGeometry(1.0, 1.0, wheelThickness + 0.5, 32)
  const goldCapMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.95,
    roughness: 0.05,
    emissive: 0xffd700,
    emissiveIntensity: 0.1
  })
  const goldCap = new THREE.Mesh(goldCapGeometry, goldCapMaterial)
  goldCap.rotation.x = Math.PI / 2
  goldCap.castShadow = true
  wheelGroup.add(goldCap)
  
  scene.add(wheelGroup)
}

function createFixedPointer() {
  const pointerGroup = new THREE.Group()
  
  const pointerLength = WHEEL_RADIUS * 0.9
  const pointerWidth = 0.5
  const pointerThickness = 0.35
  
  const pointerShape = new THREE.Shape()
  pointerShape.moveTo(0, pointerLength)
  pointerShape.lineTo(pointerWidth / 2, pointerLength * 0.15)
  pointerShape.lineTo(pointerWidth / 3, 0)
  pointerShape.lineTo(-pointerWidth / 3, 0)
  pointerShape.lineTo(-pointerWidth / 2, pointerLength * 0.15)
  pointerShape.closePath()
  
  const extrudeSettings = {
    steps: 2,
    depth: pointerThickness,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 6
  }
  
  const pointerGeometry = new THREE.ExtrudeGeometry(pointerShape, extrudeSettings)
  pointerGeometry.center()
  
  const pointerMaterial = new THREE.MeshStandardMaterial({
    color: 0xe74c3c,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0xe74c3c,
    emissiveIntensity: 0.25
  })
  
  const pointerMesh = new THREE.Mesh(pointerGeometry, pointerMaterial)
  pointerMesh.rotation.x = Math.PI / 2
  pointerMesh.position.z = pointerThickness + 0.5
  pointerMesh.position.y = -pointerLength / 2 + (pointerLength * 0.15) / 2
  pointerMesh.castShadow = true
  pointerGroup.add(pointerMesh)
  
  const baseWidth = pointerWidth * 2.5
  const baseHeight = pointerLength * 0.25
  
  const baseShape = new THREE.Shape()
  baseShape.moveTo(-baseWidth / 2, 0)
  baseShape.lineTo(baseWidth / 2, 0)
  baseShape.lineTo(baseWidth / 2.5, -baseHeight)
  baseShape.lineTo(-baseWidth / 2.5, -baseHeight)
  baseShape.closePath()
  
  const baseExtrudeSettings = {
    steps: 1,
    depth: pointerThickness * 0.8,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 4
  }
  
  const baseGeometry = new THREE.ExtrudeGeometry(baseShape, baseExtrudeSettings)
  baseGeometry.center()
  
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x2c3e50,
    metalness: 0.7,
    roughness: 0.3
  })
  
  const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial)
  baseMesh.rotation.x = Math.PI / 2
  baseMesh.position.z = pointerThickness + 0.3
  baseMesh.position.y = pointerLength * 0.85
  baseMesh.castShadow = true
  pointerGroup.add(baseMesh)
  
  const highlightGeometry = new THREE.BoxGeometry(pointerWidth * 0.3, pointerLength * 0.6, 0.1)
  const highlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xff6b6b,
    metalness: 0.5,
    roughness: 0.4,
    transparent: true,
    opacity: 0.6
  })
  const highlightMesh = new THREE.Mesh(highlightGeometry, highlightMaterial)
  highlightMesh.rotation.x = Math.PI / 2
  highlightMesh.position.z = pointerThickness + 0.75
  highlightMesh.position.y = -pointerLength * 0.2
  pointerGroup.add(highlightMesh)
  
  scene.add(pointerGroup)
}

function createBackground() {
  const particleCount = 300
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)
  
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 80
    positions[i + 1] = (Math.random() - 0.5) * 80
    positions[i + 2] = (Math.random() - 0.5) * 40 - 20
    
    const colorChoice = Math.random()
    if (colorChoice < 0.3) {
      colors[i] = 0.4
      colors[i + 1] = 0.6
      colors[i + 2] = 1.0
    } else if (colorChoice < 0.6) {
      colors[i] = 1.0
      colors[i + 1] = 0.85
      colors[i + 2] = 0.4
    } else {
      colors[i] = 0.8
      colors[i + 1] = 0.8
      colors[i + 2] = 1.0
    }
  }
  
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  
  const material = new THREE.PointsMaterial({
    size: 0.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending
  })
  
  const particles = new THREE.Points(geometry, material)
  scene.add(particles)
}

function calculateWinningSector(rotation) {
  let normalizedRotation = rotation % (Math.PI * 2)
  if (normalizedRotation < 0) {
    normalizedRotation += Math.PI * 2
  }
  
  const pointerAngle = Math.PI / 2
  
  let effectiveAngle = (normalizedRotation + pointerAngle) % (Math.PI * 2)
  if (effectiveAngle < 0) {
    effectiveAngle += Math.PI * 2
  }
  
  const sectorIndex = Math.floor(effectiveAngle / SECTOR_ANGLE) % SECTOR_COUNT
  return prizes[sectorIndex]
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function startSpin() {
  if (isSpinning.value) return
  
  isSpinning.value = true
  showResult.value = false
  
  const targetSectorIndex = Math.floor(Math.random() * SECTOR_COUNT)
  
  const sectorCenterAngle = targetSectorIndex * SECTOR_ANGLE + SECTOR_ANGLE / 2
  const pointerAngle = Math.PI / 2
  
  let requiredAngle = (sectorCenterAngle - pointerAngle) % (Math.PI * 2)
  if (requiredAngle < 0) {
    requiredAngle += Math.PI * 2
  }
  
  const minFullRotations = 6
  const maxFullRotations = 12
  const fullRotations = minFullRotations + Math.random() * (maxFullRotations - minFullRotations)
  
  const startRotation = currentRotation
  const targetRotationValue = startRotation + fullRotations * Math.PI * 2 + requiredAngle
  const totalDelta = targetRotationValue - startRotation
  
  let frameCount = 0
  const totalFrames = Math.floor(240 + Math.random() * 120)
  
  function animateSpinFrame() {
    if (!isSpinning.value) return
    
    const progress = Math.min(frameCount / totalFrames, 1)
    const easedProgress = easeOutCubic(progress)
    
    currentRotation = startRotation + totalDelta * easedProgress
    
    if (wheelGroup) {
      wheelGroup.rotation.z = -currentRotation
    }
    
    if (frameCount >= totalFrames) {
      currentRotation = targetRotationValue
      isSpinning.value = false
      
      const prize = calculateWinningSector(currentRotation)
      currentPrize.value = prize
      
      setTimeout(() => {
        showResult.value = true
      }, 600)
      
      return
    }
    
    frameCount++
    spinAnimationId = requestAnimationFrame(animateSpinFrame)
  }
  
  animateSpinFrame()
}

function closeModal() {
  showResult.value = false
}

function animate() {
  animationId = requestAnimationFrame(animate)
  
  if (!isSpinning.value && wheelGroup) {
    wheelGroup.rotation.z = -currentRotation
  }
  
  renderer.render(scene, camera)
}

function onResize() {
  if (!canvasContainer.value || !camera || !renderer) return
  
  const width = canvasContainer.value.clientWidth
  const height = canvasContainer.value.clientHeight
  
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

onMounted(() => {
  createScene()
  createLights()
  createBackground()
  createWheel()
  createFixedPointer()
  
  window.addEventListener('resize', onResize)
  
  animate()
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  if (spinAnimationId) {
    cancelAnimationFrame(spinAnimationId)
  }
  
  if (renderer) {
    renderer.dispose()
    canvasContainer.value?.removeChild(renderer.domElement)
  }
})
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  background: radial-gradient(ellipse at center, #1a1a3e 0%, #0a0a1a 100%);
}

.canvas-container {
  width: 100%;
  height: calc(100% - 120px);
  position: relative;
}

.controls {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
}

.start-btn {
  padding: 18px 56px;
  font-size: 22px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 8px 30px rgba(231, 76, 60, 0.5);
  transition: all 0.3s ease;
  letter-spacing: 3px;
  text-transform: uppercase;
}

.start-btn:hover:not(.btn-disabled) {
  transform: translateX(-50%) translateY(-4px);
  box-shadow: 0 12px 40px rgba(231, 76, 60, 0.6);
}

.start-btn:active:not(.btn-disabled) {
  transform: translateX(-50%) translateY(-1px);
}

.btn-disabled {
  opacity: 0.7;
  cursor: not-allowed;
  background: linear-gradient(135deg, #7f8c8d 0%, #636e72 100%);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(8px);
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: linear-gradient(145deg, #2d3436 0%, #1a1a2e 100%);
  border-radius: 28px;
  padding: 50px 40px;
  text-align: center;
  max-width: 420px;
  width: 90%;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.6);
  animation: scaleIn 0.3s ease;
  border: 3px solid rgba(255, 215, 0, 0.4);
}

.modal-title {
  font-size: 36px;
  color: #ffd700;
  margin-bottom: 35px;
  text-shadow: 0 2px 15px rgba(255, 215, 0, 0.6);
  letter-spacing: 2px;
}

.prize-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
  margin-bottom: 35px;
}

.prize-icon {
  font-size: 90px;
  animation: bounce 1s infinite;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.prize-name {
  font-size: 32px;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 2px 15px rgba(255, 255, 255, 0.3);
  letter-spacing: 2px;
}

.close-btn {
  padding: 16px 48px;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 2px;
}

.close-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(52, 152, 219, 0.5);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  25% {
    transform: translateY(-8px) scale(1.05);
  }
  50% {
    transform: translateY(-18px) scale(1.1);
  }
  75% {
    transform: translateY(-8px) scale(1.05);
  }
}
</style>
