<template>
  <div class="hourglass-container">
    <div ref="canvasContainer" class="canvas-container"></div>
    <div class="controls">
      <button @click="startSimulation" :disabled="isRunning" class="btn btn-start">
        开始
      </button>
      <button @click="stopSimulation" :disabled="!isRunning" class="btn btn-stop">
        停止
      </button>
      <button @click="flipHourglass" :disabled="isFlipping" class="btn btn-flip">
        翻转沙漏
      </button>
      <button @click="resetSimulation" class="btn btn-reset">
        重置
      </button>
    </div>
    <div class="status">
      <span v-if="isRunning">沙子正在流动...</span>
      <span v-else-if="isFlipping">沙漏正在翻转...</span>
      <span v-else>等待开始</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const canvasContainer = ref(null)
const isRunning = ref(false)
const isFlipping = ref(false)

let scene, camera, renderer, controls
let hourglassGroup
let sandParticles = []
let topSandPile, bottomSandPile
let topSandHeight, bottomSandHeight
let topSandVolume, bottomSandVolume
let animationId
let clock
let fallingParticles = []
let flipAnimation = null
let hourglassRotation = 0
let isUpsideDown = false

const HOURGLASS_CONFIG = {
  topRadius: 2,
  bottomRadius: 2,
  neckRadius: 0.3,
  topHeight: 4,
  bottomHeight: 4,
  neckLength: 0.8,
  glassThickness: 0.05,
  totalSandVolume: 20
}

const PARTICLE_CONFIG = {
  count: 500,
  size: 0.06,
  fallSpeed: 8,
  spawnRate: 30
}

function init() {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a2e)

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.set(0, 2, 10)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  canvasContainer.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05

  clock = new THREE.Clock()

  addLights()
  createHourglass()
  createSandPiles()
  createInitialSand()

  window.addEventListener('resize', onWindowResize)
}

function addLights() {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(5, 10, 5)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.width = 2048
  directionalLight.shadow.mapSize.height = 2048
  scene.add(directionalLight)

  const pointLight = new THREE.PointLight(0x64b5f6, 0.5)
  pointLight.position.set(-5, 5, -5)
  scene.add(pointLight)

  const pointLight2 = new THREE.PointLight(0xffcc80, 0.3)
  pointLight2.position.set(5, 3, 5)
  scene.add(pointLight2)
}

function createHourglass() {
  hourglassGroup = new THREE.Group()

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0.15,
    transmission: 0.9,
    roughness: 0.05,
    metalness: 0.0,
    ior: 1.5,
    thickness: 0.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.0
  })

  const glassWireframeMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xaaddff,
    transparent: true,
    opacity: 0.3,
    roughness: 0.1,
    metalness: 0.1,
    side: THREE.DoubleSide
  })

  const topShape = new THREE.Shape()
  topShape.moveTo(0, 0)
  topShape.lineTo(HOURGLASS_CONFIG.topRadius, 0)
  topShape.lineTo(HOURGLASS_CONFIG.topRadius, HOURGLASS_CONFIG.topHeight - HOURGLASS_CONFIG.neckLength)
  topShape.lineTo(HOURGLASS_CONFIG.neckRadius, HOURGLASS_CONFIG.topHeight)
  topShape.lineTo(0, HOURGLASS_CONFIG.topHeight)
  topShape.lineTo(0, 0)

  const extrudeSettings = {
    steps: 1,
    depth: 0,
    bevelEnabled: false
  }

  const topGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(HOURGLASS_CONFIG.topRadius, 0),
    new THREE.Vector2(HOURGLASS_CONFIG.topRadius, HOURGLASS_CONFIG.topHeight - HOURGLASS_CONFIG.neckLength),
    new THREE.Vector2(HOURGLASS_CONFIG.neckRadius, HOURGLASS_CONFIG.topHeight)
  ], 64)

  const topGlass = new THREE.Mesh(topGeometry, glassMaterial)
  topGlass.castShadow = true
  topGlass.receiveShadow = true
  hourglassGroup.add(topGlass)

  const topEdges = new THREE.EdgesGeometry(topGeometry)
  const topLine = new THREE.LineSegments(topEdges, 
    new THREE.LineBasicMaterial({ color: 0x88ddff, transparent: true, opacity: 0.4 }))
  hourglassGroup.add(topLine)

  const bottomGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(0, -HOURGLASS_CONFIG.bottomHeight),
    new THREE.Vector2(HOURGLASS_CONFIG.bottomRadius, -HOURGLASS_CONFIG.bottomHeight),
    new THREE.Vector2(HOURGLASS_CONFIG.bottomRadius, -HOURGLASS_CONFIG.neckLength),
    new THREE.Vector2(HOURGLASS_CONFIG.neckRadius, 0)
  ], 64)

  const bottomGlass = new THREE.Mesh(bottomGeometry, glassMaterial)
  bottomGlass.castShadow = true
  bottomGlass.receiveShadow = true
  hourglassGroup.add(bottomGlass)

  const bottomEdges = new THREE.EdgesGeometry(bottomGeometry)
  const bottomLine = new THREE.LineSegments(bottomEdges,
    new THREE.LineBasicMaterial({ color: 0x88ddff, transparent: true, opacity: 0.4 }))
  hourglassGroup.add(bottomLine)

  const topCapGeometry = new THREE.CylinderGeometry(
    HOURGLASS_CONFIG.topRadius,
    HOURGLASS_CONFIG.topRadius,
    0.05,
    64
  )
  const topCap = new THREE.Mesh(topCapGeometry, glassWireframeMaterial)
  topCap.position.y = -0.025
  topCap.castShadow = true
  topCap.receiveShadow = true
  hourglassGroup.add(topCap)

  const bottomCapGeometry = new THREE.CylinderGeometry(
    HOURGLASS_CONFIG.bottomRadius,
    HOURGLASS_CONFIG.bottomRadius,
    0.05,
    64
  )
  const bottomCap = new THREE.Mesh(bottomCapGeometry, glassWireframeMaterial)
  bottomCap.position.y = -HOURGLASS_CONFIG.bottomHeight + 0.025
  bottomCap.castShadow = true
  bottomCap.receiveShadow = true
  hourglassGroup.add(bottomCap)

  hourglassGroup.position.y = HOURGLASS_CONFIG.bottomHeight / 2
  scene.add(hourglassGroup)
}

function createSandPiles() {
  const sandMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4d03f,
    roughness: 0.9,
    metalness: 0.0
  })

  const topPileGeometry = new THREE.ConeGeometry(0.01, 0.01, 32)
  topSandPile = new THREE.Mesh(topPileGeometry, sandMaterial)
  topSandPile.position.y = HOURGLASS_CONFIG.topHeight / 2
  hourglassGroup.add(topSandPile)

  const bottomPileGeometry = new THREE.ConeGeometry(0.01, 0.01, 32)
  bottomSandPile = new THREE.Mesh(bottomPileGeometry, sandMaterial)
  bottomSandPile.position.y = -HOURGLASS_CONFIG.bottomHeight + 0.01
  bottomSandPile.rotation.x = Math.PI
  hourglassGroup.add(bottomSandPile)

  topSandVolume = HOURGLASS_CONFIG.totalSandVolume
  bottomSandVolume = 0
  updateSandPiles()
}

function updateSandPiles() {
  const coneAngle = Math.PI / 6
  const maxRadius = HOURGLASS_CONFIG.neckRadius + (HOURGLASS_CONFIG.topHeight - HOURGLASS_CONFIG.neckLength) * Math.tan(coneAngle)

  if (topSandVolume > 0) {
    const height = Math.cbrt((3 * topSandVolume) / (Math.PI * Math.pow(Math.tan(coneAngle), 2)))
    const radius = height * Math.tan(coneAngle)
    
    const clampedRadius = Math.min(radius, maxRadius)
    const actualHeight = Math.min(height, HOURGLASS_CONFIG.topHeight)
    
    if (topSandPile.geometry instanceof THREE.ConeGeometry) {
      topSandPile.geometry.dispose()
    }
    topSandPile.geometry = new THREE.ConeGeometry(clampedRadius, actualHeight, 32)
    topSandPile.position.y = HOURGLASS_CONFIG.topHeight - actualHeight / 2
    topSandPile.visible = true
  } else {
    topSandPile.visible = false
  }

  if (bottomSandVolume > 0) {
    const height = Math.cbrt((3 * bottomSandVolume) / (Math.PI * Math.pow(Math.tan(coneAngle), 2)))
    const radius = height * Math.tan(coneAngle)
    
    const clampedRadius = Math.min(radius, maxRadius)
    const actualHeight = Math.min(height, HOURGLASS_CONFIG.bottomHeight)
    
    if (bottomSandPile.geometry instanceof THREE.ConeGeometry) {
      bottomSandPile.geometry.dispose()
    }
    bottomSandPile.geometry = new THREE.ConeGeometry(clampedRadius, actualHeight, 32)
    bottomSandPile.position.y = -HOURGLASS_CONFIG.bottomHeight + actualHeight / 2
    bottomSandPile.rotation.x = Math.PI
    bottomSandPile.visible = true
  } else {
    bottomSandPile.visible = false
  }
}

function createInitialSand() {
  const sandMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4d03f,
    roughness: 0.8,
    metalness: 0.0
  })

  const particleGeometry = new THREE.SphereGeometry(PARTICLE_CONFIG.size, 4, 4)
  
  for (let i = 0; i < PARTICLE_CONFIG.count; i++) {
    const particle = new THREE.Mesh(particleGeometry, sandMaterial)
    particle.castShadow = true
    
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * HOURGLASS_CONFIG.topRadius * 0.8
    particle.position.set(
      Math.cos(angle) * radius,
      HOURGLASS_CONFIG.topHeight - Math.random() * HOURGLASS_CONFIG.topHeight * 0.6,
      Math.sin(angle) * radius
    )
    
    particle.userData = {
      velocity: new THREE.Vector3(0, 0, 0),
      isFalling: false,
      isSettled: false
    }
    
    sandParticles.push(particle)
    hourglassGroup.add(particle)
  }
}

function spawnFallingParticle(delta) {
  if (!isRunning.value) return
  
  const spawnCount = Math.floor(PARTICLE_CONFIG.spawnRate * delta)
  
  for (let i = 0; i < spawnCount; i++) {
    if (fallingParticles.length >= PARTICLE_CONFIG.count) return
    
    let availableParticle = null
    for (const particle of sandParticles) {
      if (!particle.userData.isFalling && particle.userData.isSettled) {
        availableParticle = particle
        break
      }
    }
    
    if (!availableParticle) {
      for (const particle of sandParticles) {
        if (!particle.userData.isFalling && !particle.userData.isSettled) {
          availableParticle = particle
          break
        }
      }
    }
    
    if (availableParticle) {
      const sourceY = isUpsideDown ? 
        -HOURGLASS_CONFIG.bottomHeight + 0.5 : 
        HOURGLASS_CONFIG.topHeight - 0.5
      
      availableParticle.position.set(
        (Math.random() - 0.5) * HOURGLASS_CONFIG.neckRadius * 0.5,
        sourceY,
        (Math.random() - 0.5) * HOURGLASS_CONFIG.neckRadius * 0.5
      )
      
      availableParticle.userData.velocity.set(0, 0, 0)
      availableParticle.userData.isFalling = true
      availableParticle.userData.isSettled = false
      
      fallingParticles.push(availableParticle)
    }
  }
}

function updateParticles(delta) {
  if (!isRunning.value) return

  const gravity = -PARTICLE_CONFIG.fallSpeed
  const currentNeckY = isUpsideDown ? 
    -HOURGLASS_CONFIG.neckLength / 2 : 
    HOURGLASS_CONFIG.topHeight - HOURGLASS_CONFIG.neckLength / 2

  for (let i = fallingParticles.length - 1; i >= 0; i--) {
    const particle = fallingParticles[i]
    if (!particle.userData.isFalling) continue

    particle.userData.velocity.y += gravity * delta
    
    particle.position.y += particle.userData.velocity.y * delta

    const angle = Math.atan2(particle.position.z, particle.position.x)
    let maxRadius
    
    const localY = isUpsideDown ? 
      -particle.position.y : 
      particle.position.y
    
    if (localY >= HOURGLASS_CONFIG.topHeight - HOURGLASS_CONFIG.neckLength) {
      const neckProgress = (localY - (HOURGLASS_CONFIG.topHeight - HOURGLASS_CONFIG.neckLength)) / HOURGLASS_CONFIG.neckLength
      maxRadius = HOURGLASS_CONFIG.topRadius - (HOURGLASS_CONFIG.topRadius - HOURGLASS_CONFIG.neckRadius) * neckProgress
    } else if (localY <= -HOURGLASS_CONFIG.bottomHeight + HOURGLASS_CONFIG.neckLength) {
      const neckProgress = (-localY - (HOURGLASS_CONFIG.bottomHeight - HOURGLASS_CONFIG.neckLength)) / HOURGLASS_CONFIG.neckLength
      maxRadius = HOURGLASS_CONFIG.bottomRadius - (HOURGLASS_CONFIG.bottomRadius - HOURGLASS_CONFIG.neckRadius) * neckProgress
    } else if (localY > 0) {
      maxRadius = HOURGLASS_CONFIG.topRadius
    } else {
      maxRadius = HOURGLASS_CONFIG.bottomRadius
    }

    const currentRadius = Math.sqrt(particle.position.x ** 2 + particle.position.z ** 2)
    const maxAllowedRadius = maxRadius - PARTICLE_CONFIG.size
    
    if (currentRadius > maxAllowedRadius) {
      const scale = maxAllowedRadius / currentRadius
      particle.position.x *= scale
      particle.position.z *= scale
    }

    const targetBottomY = isUpsideDown ? 
      HOURGLASS_CONFIG.topHeight : 
      -HOURGLASS_CONFIG.bottomHeight
    
    const pileHeight = isUpsideDown ? 
      (topSandVolume > 0 ? Math.cbrt((3 * topSandVolume) / (Math.PI * Math.pow(Math.tan(Math.PI / 6), 2))) : 0) :
      (bottomSandVolume > 0 ? Math.cbrt((3 * bottomSandVolume) / (Math.PI * Math.pow(Math.tan(Math.PI / 6), 2))) : 0)
    
    const settleY = targetBottomY + pileHeight
    
    if (particle.position.y <= settleY + PARTICLE_CONFIG.size && 
        particle.userData.velocity.y < 0) {
      particle.position.y = settleY
      particle.userData.velocity.set(0, 0, 0)
      particle.userData.isFalling = false
      particle.userData.isSettled = true
      
      fallingParticles.splice(i, 1)
      
      const volumePerParticle = HOURGLASS_CONFIG.totalSandVolume / PARTICLE_CONFIG.count
      
      if (isUpsideDown) {
        topSandVolume += volumePerParticle
        bottomSandVolume = Math.max(0, bottomSandVolume - volumePerParticle)
      } else {
        bottomSandVolume += volumePerParticle
        topSandVolume = Math.max(0, topSandVolume - volumePerParticle)
      }
      
      updateSandPiles()
    }
  }

  if (isUpsideDown && bottomSandVolume <= 0) {
    stopSimulation()
  } else if (!isUpsideDown && topSandVolume <= 0) {
    stopSimulation()
  }
}

function updateFlipAnimation(delta) {
  if (!flipAnimation) return

  const flipDuration = 1.5
  flipAnimation.elapsed += delta
  
  const progress = Math.min(flipAnimation.elapsed / flipDuration, 1)
  const easeProgress = 1 - Math.pow(1 - progress, 3)
  
  hourglassRotation = flipAnimation.startRotation + Math.PI * easeProgress
  
  hourglassGroup.rotation.z = hourglassRotation

  if (progress >= 1) {
    isFlipping.value = false
    flipAnimation = null
    isUpsideDown = !isUpsideDown
    
    const temp = topSandVolume
    topSandVolume = bottomSandVolume
    bottomSandVolume = temp
    updateSandPiles()
    
    for (const particle of sandParticles) {
      particle.position.y = -particle.position.y
      particle.userData.velocity.y = 0
      particle.userData.isFalling = false
      particle.userData.isSettled = true
    }
    
    fallingParticles = []
  }
}

function animate() {
  animationId = requestAnimationFrame(animate)
  
  const delta = Math.min(clock.getDelta(), 0.1)

  updateFlipAnimation(delta)
  
  if (isRunning.value) {
    spawnFallingParticle(delta)
    updateParticles(delta)
  }

  controls.update()
  renderer.render(scene, camera)
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

function startSimulation() {
  if (isRunning.value) return
  
  if (isUpsideDown && topSandVolume <= 0) {
    return
  }
  if (!isUpsideDown && topSandVolume <= 0) {
    return
  }
  
  isRunning.value = true
}

function stopSimulation() {
  isRunning.value = false
}

function flipHourglass() {
  if (isFlipping.value) return
  
  stopSimulation()
  isFlipping.value = true
  
  flipAnimation = {
    startRotation: hourglassRotation,
    elapsed: 0
  }
}

function resetSimulation() {
  stopSimulation()
  
  while (flipAnimation) {
    updateFlipAnimation(0.1)
  }
  
  isUpsideDown = false
  hourglassRotation = 0
  hourglassGroup.rotation.z = 0
  
  topSandVolume = HOURGLASS_CONFIG.totalSandVolume
  bottomSandVolume = 0
  updateSandPiles()
  
  for (const particle of sandParticles) {
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * HOURGLASS_CONFIG.topRadius * 0.8
    particle.position.set(
      Math.cos(angle) * radius,
      HOURGLASS_CONFIG.topHeight - Math.random() * HOURGLASS_CONFIG.topHeight * 0.6,
      Math.sin(angle) * radius
    )
    particle.userData.velocity.set(0, 0, 0)
    particle.userData.isFalling = false
    particle.userData.isSettled = false
  }
  
  fallingParticles = []
}

onMounted(() => {
  init()
  animate()
})

onUnmounted(() => {
  cancelAnimationFrame(animationId)
  window.removeEventListener('resize', onWindowResize)
  
  if (renderer) {
    renderer.dispose()
    canvasContainer.value?.removeChild(renderer.domElement)
  }
})
</script>

<style scoped>
.hourglass-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.canvas-container {
  width: 100%;
  height: 100%;
}

.controls {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 15px;
  z-index: 100;
}

.btn {
  padding: 12px 28px;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.btn-start {
  background: linear-gradient(135deg, #00c853 0%, #00e676 100%);
  color: white;
}

.btn-start:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 200, 83, 0.4);
}

.btn-stop {
  background: linear-gradient(135deg, #ff1744 0%, #ff5252 100%);
  color: white;
}

.btn-stop:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 23, 68, 0.4);
}

.btn-flip {
  background: linear-gradient(135deg, #2979ff 0%, #448aff 100%);
  color: white;
}

.btn-flip:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(41, 121, 255, 0.4);
}

.btn-reset {
  background: linear-gradient(135deg, #ff9100 0%, #ffab40 100%);
  color: white;
}

.btn-reset:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 145, 0, 0.4);
}

.status {
  position: absolute;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  color: #64b5f6;
  font-weight: 500;
  text-shadow: 0 2px 10px rgba(100, 181, 246, 0.5);
  padding: 10px 30px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 20px;
  backdrop-filter: blur(10px);
}
</style>
