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
  { name: '特等奖', icon: '🏆', color: 0xffd700 },
  { name: '一等奖', icon: '💎', color: 0xff6b6b },
  { name: '二等奖', icon: '🎁', color: 0x4ecdc4 },
  { name: '三等奖', icon: '🎪', color: 0x45b7d1 },
  { name: '四等奖', icon: '🎯', color: 0xf9ca24 },
  { name: '五等奖', icon: '🎨', color: 0x6c5ce7 },
  { name: '六等奖', icon: '🎵', color: 0xfd79a8 },
  { name: '谢谢参与', icon: '😅', color: 0x636e72 }
]

const SECTOR_COUNT = prizes.length
const SECTOR_ANGLE = (Math.PI * 2) / SECTOR_COUNT

let scene = null
let camera = null
let renderer = null
let wheelGroup = null
let pointerMesh = null
let animationId = null

let currentRotation = 0
let targetRotation = 0
let rotationSpeed = 0
let isDecelerating = false

function createScene() {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a2e)
  scene.fog = new THREE.Fog(0x1a1a2e, 10, 50)
  
  camera = new THREE.PerspectiveCamera(
    60,
    canvasContainer.value.clientWidth / canvasContainer.value.clientHeight,
    0.1,
    1000
  )
  camera.position.set(0, 8, 12)
  camera.lookAt(0, 0, 0)
  
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(canvasContainer.value.clientWidth, canvasContainer.value.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  canvasContainer.value.appendChild(renderer.domElement)
}

function createLights() {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)
  
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2)
  mainLight.position.set(5, 10, 5)
  mainLight.castShadow = true
  mainLight.shadow.mapSize.width = 2048
  mainLight.shadow.mapSize.height = 2048
  mainLight.shadow.camera.near = 0.5
  mainLight.shadow.camera.far = 50
  mainLight.shadow.camera.left = -10
  mainLight.shadow.camera.right = 10
  mainLight.shadow.camera.top = 10
  mainLight.shadow.camera.bottom = -10
  scene.add(mainLight)
  
  const fillLight = new THREE.DirectionalLight(0x4a90d9, 0.5)
  fillLight.position.set(-5, 5, -5)
  scene.add(fillLight)
  
  const pointLight = new THREE.PointLight(0xffd700, 0.8, 20)
  pointLight.position.set(0, 5, 0)
  scene.add(pointLight)
}

function createSectorGeometry(index) {
  const innerRadius = 1.5
  const outerRadius = 5
  const thickness = 0.8
  
  const startAngle = Math.PI / 2 - index * SECTOR_ANGLE
  const endAngle = Math.PI / 2 - (index + 1) * SECTOR_ANGLE
  
  const extrudeSettings = {
    steps: 1,
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 4
  }
  
  const shape = new THREE.Shape()
  
  const innerStartX = Math.cos(startAngle) * innerRadius
  const innerStartY = Math.sin(startAngle) * innerRadius
  const outerStartX = Math.cos(startAngle) * outerRadius
  const outerStartY = Math.sin(startAngle) * outerRadius
  const outerEndX = Math.cos(endAngle) * outerRadius
  const outerEndY = Math.sin(endAngle) * outerRadius
  const innerEndX = Math.cos(endAngle) * innerRadius
  const innerEndY = Math.sin(endAngle) * innerRadius
  
  shape.moveTo(innerStartX, innerStartY)
  shape.lineTo(outerStartX, outerStartY)
  shape.absarc(0, 0, outerRadius, startAngle, endAngle, false)
  shape.lineTo(innerEndX, innerEndY)
  shape.absarc(0, 0, innerRadius, endAngle, startAngle, true)
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings)
  geometry.center()
  
  return geometry
}

function createWheel() {
  wheelGroup = new THREE.Group()
  
  const baseGeometry = new THREE.CylinderGeometry(5.5, 5.5, 1.2, 64)
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x2d3436,
    metalness: 0.3,
    roughness: 0.7
  })
  const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial)
  baseMesh.rotation.x = Math.PI / 2
  baseMesh.position.z = -0.1
  baseMesh.receiveShadow = true
  baseMesh.castShadow = true
  wheelGroup.add(baseMesh)
  
  const ringGeometry = new THREE.TorusGeometry(5.2, 0.15, 16, 100)
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0xffd700,
    emissiveIntensity: 0.2
  })
  const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial)
  ringMesh.rotation.x = Math.PI / 2
  ringMesh.position.z = 0.4
  ringMesh.castShadow = true
  wheelGroup.add(ringMesh)
  
  for (let i = 0; i < SECTOR_COUNT; i++) {
    const geometry = createSectorGeometry(i)
    const material = new THREE.MeshStandardMaterial({
      color: prizes[i].color,
      metalness: 0.2,
      roughness: 0.6,
      side: THREE.DoubleSide
    })
    
    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = Math.PI / 2
    mesh.position.z = 0
    mesh.castShadow = true
    mesh.receiveShadow = true
    
    wheelGroup.add(mesh)
  }
  
  const centerGeometry = new THREE.CylinderGeometry(1.5, 1.5, 0.9, 32)
  const centerMaterial = new THREE.MeshStandardMaterial({
    color: 0x2d3436,
    metalness: 0.6,
    roughness: 0.3
  })
  const centerMesh = new THREE.Mesh(centerGeometry, centerMaterial)
  centerMesh.rotation.x = Math.PI / 2
  centerMesh.position.z = 0
  centerMesh.castShadow = true
  wheelGroup.add(centerMesh)
  
  const knobGeometry = new THREE.SphereGeometry(0.8, 32, 32)
  const knobMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0xffd700,
    emissiveIntensity: 0.3
  })
  const knobMesh = new THREE.Mesh(knobGeometry, knobMaterial)
  knobMesh.position.z = 0.6
  knobMesh.castShadow = true
  wheelGroup.add(knobMesh)
  
  scene.add(wheelGroup)
}

function createPointer() {
  const pointerGroup = new THREE.Group()
  
  const pointerShape = new THREE.Shape()
  pointerShape.moveTo(0, 1.2)
  pointerShape.lineTo(0.3, 0)
  pointerShape.lineTo(0.1, -0.2)
  pointerShape.lineTo(-0.1, -0.2)
  pointerShape.lineTo(-0.3, 0)
  
  const extrudeSettings = {
    steps: 1,
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3
  }
  
  const geometry = new THREE.ExtrudeGeometry(pointerShape, extrudeSettings)
  geometry.center()
  
  const material = new THREE.MeshStandardMaterial({
    color: 0xe74c3c,
    metalness: 0.7,
    roughness: 0.2,
    emissive: 0xe74c3c,
    emissiveIntensity: 0.3
  })
  
  pointerMesh = new THREE.Mesh(geometry, material)
  pointerMesh.rotation.x = Math.PI / 2
  pointerMesh.position.set(0, 0, 1.5)
  pointerMesh.castShadow = true
  
  pointerGroup.add(pointerMesh)
  scene.add(pointerGroup)
}

function createFloor() {
  const floorGeometry = new THREE.PlaneGeometry(30, 30)
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x16213e,
    metalness: 0.1,
    roughness: 0.9
  })
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -2
  floor.receiveShadow = true
  scene.add(floor)
}

function calculateWinningPrize() {
  const normalizedRotation = currentRotation % (Math.PI * 2)
  const positiveRotation = normalizedRotation < 0 ? normalizedRotation + Math.PI * 2 : normalizedRotation
  const winIndex = Math.floor(positiveRotation / SECTOR_ANGLE) % SECTOR_COUNT
  
  return prizes[winIndex]
}

function startSpin() {
  if (isSpinning.value) return
  
  isSpinning.value = true
  showResult.value = false
  
  const minRotations = 5
  const maxRotations = 10
  const additionalRotations = minRotations + Math.random() * (maxRotations - minRotations)
  
  const targetSector = Math.floor(Math.random() * SECTOR_COUNT)
  const targetAngleOffset = targetSector * SECTOR_ANGLE + SECTOR_ANGLE / 2
  
  targetRotation = currentRotation + additionalRotations * Math.PI * 2 + targetAngleOffset
  
  rotationSpeed = Math.PI * 0.3
  isDecelerating = false
  
  animateSpin()
}

function animateSpin() {
  if (!isSpinning.value) return
  
  if (!isDecelerating) {
    currentRotation += rotationSpeed
    
    const remainingAngle = targetRotation - currentRotation
    const decelerationStartAngle = Math.PI * 6
    
    if (remainingAngle < decelerationStartAngle && remainingAngle > 0) {
      isDecelerating = true
    }
  } else {
    const remainingAngle = targetRotation - currentRotation
    
    if (remainingAngle > 0.01) {
      const decelerationRate = 0.97
      rotationSpeed *= decelerationRate
      
      const minSpeed = 0.005
      if (rotationSpeed < minSpeed) rotationSpeed = minSpeed
      
      currentRotation += rotationSpeed
    } else {
      currentRotation = targetRotation
      isSpinning.value = false
      
      const prize = calculateWinningPrize()
      currentPrize.value = prize
      
      setTimeout(() => {
        showResult.value = true
      }, 500)
      
      return
    }
  }
  
  if (wheelGroup) {
    wheelGroup.rotation.z = -currentRotation
  }
  
  animationId = requestAnimationFrame(animateSpin)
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
  createFloor()
  createWheel()
  createPointer()
  
  window.addEventListener('resize', onResize)
  
  animate()
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  
  if (animationId) {
    cancelAnimationFrame(animationId)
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
  padding: 16px 48px;
  font-size: 20px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 8px 25px rgba(231, 76, 60, 0.4);
  transition: all 0.3s ease;
  letter-spacing: 2px;
}

.start-btn:hover:not(.btn-disabled) {
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(231, 76, 60, 0.5);
}

.start-btn:active:not(.btn-disabled) {
  transform: translateY(-1px);
}

.btn-disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: linear-gradient(135deg, #95a5a6 0%, #7f8c8d 100%);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(5px);
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: linear-gradient(135deg, #2d3436 0%, #1a1a2e 100%);
  border-radius: 24px;
  padding: 40px;
  text-align: center;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: scaleIn 0.3s ease;
  border: 2px solid rgba(255, 215, 0, 0.3);
}

.modal-title {
  font-size: 32px;
  color: #ffd700;
  margin-bottom: 30px;
  text-shadow: 0 2px 10px rgba(255, 215, 0, 0.5);
}

.prize-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

.prize-icon {
  font-size: 80px;
  animation: bounce 1s infinite;
}

.prize-name {
  font-size: 28px;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 2px 10px rgba(255, 255, 255, 0.3);
}

.close-btn {
  padding: 14px 40px;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(52, 152, 219, 0.4);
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
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-15px);
  }
}
</style>
