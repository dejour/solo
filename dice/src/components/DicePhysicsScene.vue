<template>
  <div class="scene-container" ref="sceneContainer"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'
import * as CANNON from 'cannon-es'

const props = defineProps({
  diceCount: {
    type: Number,
    default: 1
  },
  isRolling: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['rollComplete', 'diceValuesUpdate'])

const sceneContainer = ref(null)

let scene = null
let camera = null
let renderer = null
let world = null
let diceMeshes = []
let diceBodies = []
let animationId = null
let currentDiceValues = []
let initialized = false
let diceMaterials = null

const DICE_SIZE = 1.2
const DICE_MASS = 1
const GRAVITY = -20

const createDiceFaceTexture = (dotPositions) => {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 256, 256)
  
  ctx.strokeStyle = '#333333'
  ctx.lineWidth = 6
  ctx.strokeRect(3, 3, 250, 250)
  
  const cx = 128, cy = 128
  const offset = 72
  const radius = 22
  
  const positions = {
    center: [cx, cy],
    topLeft: [cx - offset, cy - offset],
    topRight: [cx + offset, cy - offset],
    midLeft: [cx - offset, cy],
    midRight: [cx + offset, cy],
    botLeft: [cx - offset, cy + offset],
    botRight: [cx + offset, cy + offset]
  }
  
  dotPositions.forEach(key => {
    const [x, y] = positions[key]
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#111111'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x - 4, y - 4, radius * 0.3, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.4)'
    ctx.fill()
  })
  
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

const createDiceMaterials = () => {
  if (diceMaterials) return diceMaterials
  
  const faceDotConfigs = {
    1: ['center'],
    2: ['topRight', 'botLeft'],
    3: ['center', 'topRight', 'botLeft'],
    4: ['topLeft', 'topRight', 'botLeft', 'botRight'],
    5: ['center', 'topLeft', 'topRight', 'botLeft', 'botRight'],
    6: ['topLeft', 'topRight', 'midLeft', 'midRight', 'botLeft', 'botRight']
  }
  
  const boxGeometryFaceOrder = [5, 2, 1, 6, 3, 4]
  
  const orderedConfigs = boxGeometryFaceOrder.map(value => faceDotConfigs[value])
  
  diceMaterials = orderedConfigs.map(dots => 
    new THREE.MeshStandardMaterial({
      map: createDiceFaceTexture(dots),
      metalness: 0.05,
      roughness: 0.5
    })
  )
  
  return diceMaterials
}

const initScene = () => {
  const container = sceneContainer.value
  if (!container) return
  
  const width = container.clientWidth || 800
  const height = container.clientHeight || 500
  
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1e2732)
  
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
  camera.position.set(0, 9, 14)
  camera.lookAt(0, 0, 0)
  
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)
  
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
  scene.add(ambientLight)
  
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2)
  mainLight.position.set(6, 12, 6)
  mainLight.castShadow = true
  mainLight.shadow.mapSize.width = 1024
  mainLight.shadow.mapSize.height = 1024
  mainLight.shadow.camera.near = 0.5
  mainLight.shadow.camera.far = 50
  mainLight.shadow.camera.left = -12
  mainLight.shadow.camera.right = 12
  mainLight.shadow.camera.top = 12
  mainLight.shadow.camera.bottom = -12
  scene.add(mainLight)
  
  const fillLight = new THREE.DirectionalLight(0x6699ff, 0.3)
  fillLight.position.set(-5, 8, -5)
  scene.add(fillLight)
  
  const floorGeo = new THREE.PlaneGeometry(25, 25)
  const floorMat = new THREE.MeshStandardMaterial({ 
    color: 0x3d4f5f,
    roughness: 0.95
  })
  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
  
  initPhysics()
  
  initialized = true
  animate()
}

const initPhysics = () => {
  world = new CANNON.World()
  world.gravity.set(0, GRAVITY, 0)
  world.broadphase = new CANNON.NaiveBroadphase()
  world.solver.iterations = 20
  
  const groundShape = new CANNON.Plane()
  const groundBody = new CANNON.Body({ mass: 0 })
  groundBody.addShape(groundShape)
  groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
  world.addBody(groundBody)
  
  const boundary = 9
  const wallHeight = 3
  
  const addWall = (x, y, z, rotY) => {
    const wallShape = new CANNON.Box(new CANNON.Vec3(boundary, wallHeight / 2, 0.3))
    const wallBody = new CANNON.Body({ mass: 0 })
    wallBody.addShape(wallShape)
    wallBody.position.set(x, y, z)
    wallBody.quaternion.setFromEuler(0, rotY, 0)
    world.addBody(wallBody)
  }
  
  addWall(0, wallHeight / 2, -boundary, 0)
  addWall(0, wallHeight / 2, boundary, 0)
  addWall(-boundary, wallHeight / 2, 0, Math.PI / 2)
  addWall(boundary, wallHeight / 2, 0, Math.PI / 2)
  
  const diceMat = new CANNON.Material()
  const groundMat = new CANNON.Material()
  
  const diceGroundContact = new CANNON.ContactMaterial(diceMat, groundMat, {
    friction: 0.5,
    restitution: 0.45
  })
  world.addContactMaterial(diceGroundContact)
  
  const diceDiceContact = new CANNON.ContactMaterial(diceMat, diceMat, {
    friction: 0.4,
    restitution: 0.4
  })
  world.addContactMaterial(diceDiceContact)
}

const createSingleDice = (index, totalCount) => {
  const geometry = new THREE.BoxGeometry(DICE_SIZE, DICE_SIZE, DICE_SIZE)
  const materials = createDiceMaterials()
  
  const mesh = new THREE.Mesh(geometry, materials)
  mesh.castShadow = true
  mesh.receiveShadow = true
  
  const half = DICE_SIZE / 2
  const shape = new CANNON.Box(new CANNON.Vec3(half, half, half))
  const diceMaterial = new CANNON.Material()
  
  const body = new CANNON.Body({
    mass: DICE_MASS,
    shape: shape,
    material: diceMaterial,
    linearDamping: 0.2,
    angularDamping: 0.35
  })
  
  const spacing = 2.8
  const startX = -((totalCount - 1) * spacing) / 2
  const xPos = startX + index * spacing
  
  mesh.position.set(xPos, 10 + index * 1.2, (Math.random() - 0.5) * 3)
  body.position.copy(mesh.position)
  
  const euler = new THREE.Euler(
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2
  )
  mesh.quaternion.setFromEuler(euler)
  body.quaternion.copy(mesh.quaternion)
  
  body.velocity.set(
    (Math.random() - 0.5) * 8,
    -4 - Math.random() * 4,
    (Math.random() - 0.5) * 8
  )
  
  body.angularVelocity.set(
    (Math.random() - 0.5) * 30,
    (Math.random() - 0.5) * 30,
    (Math.random() - 0.5) * 30
  )
  
  scene.add(mesh)
  world.addBody(body)
  
  return { mesh, body }
}

const calculateDiceValue = (mesh) => {
  const worldUp = new THREE.Vector3(0, 1, 0)
  
  const faceNormals = [
    { normal: new THREE.Vector3(0, 1, 0), value: 1 },
    { normal: new THREE.Vector3(0, -1, 0), value: 6 },
    { normal: new THREE.Vector3(1, 0, 0), value: 5 },
    { normal: new THREE.Vector3(-1, 0, 0), value: 2 },
    { normal: new THREE.Vector3(0, 0, 1), value: 3 },
    { normal: new THREE.Vector3(0, 0, -1), value: 4 }
  ]
  
  let bestValue = 1
  let maxDot = -1
  
  faceNormals.forEach(face => {
    const rotatedNormal = face.normal.clone().applyQuaternion(mesh.quaternion)
    const dot = rotatedNormal.dot(worldUp)
    if (dot > maxDot) {
      maxDot = dot
      bestValue = face.value
    }
  })
  
  return bestValue
}

const removeAllDice = () => {
  diceMeshes.forEach(mesh => {
    scene.remove(mesh)
    mesh.geometry.dispose()
  })
  
  diceBodies.forEach(body => {
    world.removeBody(body)
  })
  
  diceMeshes = []
  diceBodies = []
}

const startRolling = () => {
  if (!initialized) return
  
  removeAllDice()
  
  for (let i = 0; i < props.diceCount; i++) {
    const { mesh, body } = createSingleDice(i, props.diceCount)
    diceMeshes.push(mesh)
    diceBodies.push(body)
  }
  
  currentDiceValues = new Array(props.diceCount).fill(1)
  emit('diceValuesUpdate', [...currentDiceValues])
}

const checkIfBodyIsMoving = (body) => {
  const linearSpeed = body.velocity.length()
  const angularSpeed = body.angularVelocity.length()
  return linearSpeed > 0.08 || angularSpeed > 0.15
}

let stillFrameCount = 0
const REQUIRED_STILL_FRAMES = 70

const animate = () => {
  animationId = requestAnimationFrame(animate)
  
  if (world) {
    world.step(1 / 60)
  }
  
  if (diceMeshes.length > 0) {
    let allDiceSettled = true
    const newValues = [...currentDiceValues]
    
    diceMeshes.forEach((mesh, index) => {
      const body = diceBodies[index]
      if (!body) return
      
      mesh.position.copy(body.position)
      mesh.quaternion.copy(body.quaternion)
      
      const moving = checkIfBodyIsMoving(body)
      if (moving) allDiceSettled = false
      
      if (!moving && props.isRolling) {
        newValues[index] = calculateDiceValue(mesh)
      }
    })
    
    if (props.isRolling) {
      if (!allDiceSettled) {
        stillFrameCount = 0
      } else {
        stillFrameCount++
      }
      
      const valuesHaveChanged = newValues.some((v, i) => v !== currentDiceValues[i])
      if (valuesHaveChanged) {
        currentDiceValues = newValues
        emit('diceValuesUpdate', [...currentDiceValues])
      }
      
      if (stillFrameCount >= REQUIRED_STILL_FRAMES) {
        emit('rollComplete', [...currentDiceValues])
      }
    }
  }
  
  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

const handleResize = () => {
  if (!sceneContainer.value || !camera || !renderer) return
  
  const width = sceneContainer.value.clientWidth
  const height = sceneContainer.value.clientHeight
  
  if (width === 0 || height === 0) return
  
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

watch(() => props.diceCount, () => {
  if (!props.isRolling && initialized) {
    removeAllDice()
  }
})

watch(() => props.isRolling, (newValue) => {
  if (newValue && initialized) {
    stillFrameCount = 0
    startRolling()
  }
})

onMounted(() => {
  setTimeout(() => {
    initScene()
  }, 100)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  removeAllDice()
  
  if (renderer) {
    renderer.dispose()
    if (sceneContainer.value && renderer.domElement) {
      sceneContainer.value.removeChild(renderer.domElement)
    }
  }
})
</script>

<style scoped>
.scene-container {
  width: 100%;
  height: 100%;
  min-height: 450px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 
    0 25px 80px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

:deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
