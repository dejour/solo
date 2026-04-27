<template>
  <div ref="containerRef" class="hourglass-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const containerRef = ref(null)
let scene, camera, renderer, controls
let hourglassGroup
let glassMesh, topSandMesh, bottomSandMesh
let sandParticles = []
let sandGeometry, sandMaterial, sandMesh
let animationId = null
let isRunning = false
let isFlipping = false
let gravityDirection = -1 // -1 表示向下（重力沿-Y轴）
let targetRotation = 0
let currentRotation = 0
const BOTTLE_NECK_Y = 0.1 // 瓶颈中心Y位置
const BOTTLE_NECK_RADIUS = 0.05 // 瓶颈半径
const UPPER_CHAMBER_TOP = 1.2 // 上腔顶部
const LOWER_CHAMBER_BOTTOM = -1.2 // 下腔底部
const MAX_RADIUS = 0.8 // 最大半径

// 暴露给父组件的方法
const start = () => {
  isRunning = true
}

const pause = () => {
  isRunning = false
}

const flip = () => {
  if (isFlipping) return
  isFlipping = true
  targetRotation += Math.PI
  gravityDirection *= -1
  
  // 交换上下沙堆
  const temp = topSandMesh
  topSandMesh = bottomSandMesh
  bottomSandMesh = temp
}

const reset = () => {
  isRunning = false
  isFlipping = false
  gravityDirection = -1
  targetRotation = 0
  currentRotation = 0
  
  // 重置沙子
  initSandParticles()
  hourglassGroup.rotation.x = 0
  updateSandPiles()
}

// 创建沙漏轮廓曲线 - 水滴形状
function createHourglassCurve() {
  const points = []
  
  // 上腔 - 水滴形状
  for (let i = 0; i <= 50; i++) {
    const t = i / 50
    const y = BOTTLE_NECK_Y + t * (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y)
    // 水滴形状：使用二次曲线，顶部更圆润
    const normalizedY = (y - BOTTLE_NECK_Y) / (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y)
    const radius = BOTTLE_NECK_RADIUS + (MAX_RADIUS - BOTTLE_NECK_RADIUS) * 
      Math.pow(normalizedY, 0.5) * Math.pow(2 - normalizedY, 0.5)
    points.push(new THREE.Vector2(radius, y))
  }
  
  // 下腔 - 水滴形状（与上腔对称）
  for (let i = 50; i >= 0; i--) {
    const t = i / 50
    const y = -BOTTLE_NECK_Y - (1 - t) * (BOTTLE_NECK_Y - LOWER_CHAMBER_BOTTOM)
    const normalizedY = (y - LOWER_CHAMBER_BOTTOM) / (-BOTTLE_NECK_Y - LOWER_CHAMBER_BOTTOM)
    const radius = BOTTLE_NECK_RADIUS + (MAX_RADIUS - BOTTLE_NECK_RADIUS) * 
      Math.pow(normalizedY, 0.5) * Math.pow(2 - normalizedY, 0.5)
    points.push(new THREE.Vector2(radius, y))
  }
  
  return points
}

// 创建玻璃容器
function createGlassContainer() {
  const points = createHourglassCurve()
  
  // 创建外表面
  const outerShape = new THREE.Shape()
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    if (i === 0) {
      outerShape.moveTo(p.x, p.y)
    } else {
      outerShape.lineTo(p.x, p.y)
    }
  }
  
  // 内表面（稍微小一点，形成玻璃厚度）
  const innerPoints = []
  const glassThickness = 0.015
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    let innerRadius = p.x - glassThickness
    // 确保瓶颈处不会变成负数
    if (p.y > -BOTTLE_NECK_Y && p.y < BOTTLE_NECK_Y) {
      innerRadius = Math.max(0.01, p.x - glassThickness)
    }
    innerPoints.push(new THREE.Vector2(innerRadius, p.y))
  }
  
  // 使用 LatheGeometry 创建3D模型
  const outerGeometry = new THREE.LatheGeometry(points, 64)
  const innerGeometry = new THREE.LatheGeometry(innerPoints, 64)
  
  // 玻璃材质 - 透明，有折射效果
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0.3,
    transmission: 0.9,
    roughness: 0.1,
    metalness: 0.0,
    ior: 1.5,
    thickness: 0.02,
    specularIntensity: 1,
    specularColor: 0xffffff,
    envMapIntensity: 1,
    side: THREE.DoubleSide
  })
  
  // 创建外玻璃
  glassMesh = new THREE.Mesh(outerGeometry, glassMaterial)
  
  // 创建沙堆（使用简单的圆柱体表示，高度会动态变化）
  const sandPileGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.01, 32)
  const sandPileMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4d03f,
    roughness: 0.8,
    metalness: 0.1
  })
  
  topSandMesh = new THREE.Mesh(sandPileGeometry, sandPileMaterial)
  topSandMesh.position.y = BOTTLE_NECK_Y + 0.01
  
  bottomSandMesh = new THREE.Mesh(sandPileGeometry, sandPileMaterial)
  bottomSandMesh.position.y = -BOTTLE_NECK_Y - 0.01
  
  // 初始时上腔有沙子
  updateSandPiles()
  
  return glassMesh
}

// 创建沙粒系统
function createSandParticles() {
  const particleCount = 2000
  
  // 使用 InstancedMesh 高效渲染大量沙粒
  sandGeometry = new THREE.SphereGeometry(0.012, 8, 6)
  sandMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4d03f,
    roughness: 0.9,
    metalness: 0.05
  })
  
  sandMesh = new THREE.InstancedMesh(sandGeometry, sandMaterial, particleCount)
  
  const dummy = new THREE.Object3D()
  sandParticles = []
  
  // 初始化沙粒位置 - 上腔
  for (let i = 0; i < particleCount; i++) {
    const particle = {
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      active: true,
      inTop: true,
      settled: false,
      settledY: 0
    }
    
    // 随机分布在上腔
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * (MAX_RADIUS * 0.8)
    const y = BOTTLE_NECK_Y + Math.random() * (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y - 0.1)
    
    particle.position.set(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    )
    
    particle.velocity.set(
      (Math.random() - 0.5) * 0.001,
      0,
      (Math.random() - 0.5) * 0.001
    )
    
    sandParticles.push(particle)
    
    // 设置实例矩阵
    dummy.position.copy(particle.position)
    dummy.scale.setScalar(1)
    dummy.updateMatrix()
    sandMesh.setMatrixAt(i, dummy.matrix)
  }
  
  sandMesh.instanceMatrix.needsUpdate = true
  return sandMesh
}

// 初始化沙粒（用于重置）
function initSandParticles() {
  if (!sandParticles || !sandMesh) return
  
  const dummy = new THREE.Object3D()
  
  for (let i = 0; i < sandParticles.length; i++) {
    const particle = sandParticles[i]
    
    // 重置到上腔
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * (MAX_RADIUS * 0.8)
    const y = BOTTLE_NECK_Y + Math.random() * (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y - 0.1)
    
    particle.position.set(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    )
    
    particle.velocity.set(
      (Math.random() - 0.5) * 0.001,
      0,
      (Math.random() - 0.5) * 0.001
    )
    
    particle.active = true
    particle.inTop = true
    particle.settled = false
    particle.settledY = 0
    
    // 更新实例矩阵
    dummy.position.copy(particle.position)
    dummy.updateMatrix()
    sandMesh.setMatrixAt(i, dummy.matrix)
  }
  
  sandMesh.instanceMatrix.needsUpdate = true
}

// 计算沙漏在特定Y位置的半径
function getHourglassRadiusAtY(y) {
  if (y > UPPER_CHAMBER_TOP || y < LOWER_CHAMBER_BOTTOM) {
    return 0
  }
  
  if (y >= BOTTLE_NECK_Y) {
    // 上腔
    const normalizedY = (y - BOTTLE_NECK_Y) / (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y)
    return BOTTLE_NECK_RADIUS + (MAX_RADIUS - BOTTLE_NECK_RADIUS) * 
      Math.pow(normalizedY, 0.5) * Math.pow(2 - normalizedY, 0.5)
  } else if (y <= -BOTTLE_NECK_Y) {
    // 下腔
    const normalizedY = (y - LOWER_CHAMBER_BOTTOM) / (-BOTTLE_NECK_Y - LOWER_CHAMBER_BOTTOM)
    return BOTTLE_NECK_RADIUS + (MAX_RADIUS - BOTTLE_NECK_RADIUS) * 
      Math.pow(normalizedY, 0.5) * Math.pow(2 - normalizedY, 0.5)
  } else {
    // 瓶颈区域 - 线性过渡
    const t = (y - (-BOTTLE_NECK_Y)) / (2 * BOTTLE_NECK_Y)
    return BOTTLE_NECK_RADIUS
  }
}

// 碰撞检测 - 检查沙粒是否在容器内
function checkCollision(particle) {
  const pos = particle.position
  const radius = getHourglassRadiusAtY(pos.y)
  const distFromCenter = Math.sqrt(pos.x * pos.x + pos.z * pos.z)
  
  // 检查是否超出容器
  if (distFromCenter > radius - 0.012) {
    // 计算法向量
    const normal = new THREE.Vector3(pos.x, 0, pos.z).normalize()
    
    // 反射速度
    const dotProduct = particle.velocity.dot(normal)
    particle.velocity.sub(normal.multiplyScalar(2 * dotProduct))
    particle.velocity.multiplyScalar(0.5) // 能量损失
    
    // 将位置推回容器内
    const pushBack = (radius - 0.012 - distFromCenter)
    normal.multiplyScalar(pushBack)
    pos.add(normal)
  }
  
  // 检查上下边界
  if (pos.y > UPPER_CHAMBER_TOP - 0.012) {
    pos.y = UPPER_CHAMBER_TOP - 0.012
    particle.velocity.y = Math.abs(particle.velocity.y) * 0.5
  }
  
  if (pos.y < LOWER_CHAMBER_BOTTOM + 0.012) {
    pos.y = LOWER_CHAMBER_BOTTOM + 0.012
    particle.velocity.y = -Math.abs(particle.velocity.y) * 0.5
    particle.settled = true
  }
}

// 计算上腔和下腔的沙粒数量
function countSandInChambers() {
  let topCount = 0
  let bottomCount = 0
  
  for (const particle of sandParticles) {
    if (particle.inTop) {
      topCount++
    } else {
      bottomCount++
    }
  }
  
  return { topCount, bottomCount }
}

// 更新沙堆显示
function updateSandPiles() {
  const { topCount, bottomCount } = countSandInChambers()
  const total = sandParticles.length
  
  // 更新上腔沙堆
  if (topCount > 0 && topSandMesh) {
    const fillRatio = topCount / total
    const height = fillRatio * (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y) * 0.8
    const radius = getHourglassRadiusAtY(BOTTLE_NECK_Y + height / 2) * 0.9
    
    // 重新创建几何体
    if (topSandMesh.geometry) topSandMesh.geometry.dispose()
    topSandMesh.geometry = new THREE.CylinderGeometry(radius * 0.7, radius, height, 32)
    topSandMesh.position.y = BOTTLE_NECK_Y + height / 2
    topSandMesh.visible = height > 0.02
  } else if (topSandMesh) {
    topSandMesh.visible = false
  }
  
  // 更新下腔沙堆
  if (bottomCount > 0 && bottomSandMesh) {
    const fillRatio = bottomCount / total
    const height = fillRatio * (BOTTLE_NECK_Y - LOWER_CHAMBER_BOTTOM) * 0.8
    const radius = getHourglassRadiusAtY(-BOTTLE_NECK_Y - height / 2) * 0.9
    
    // 重新创建几何体
    if (bottomSandMesh.geometry) bottomSandMesh.geometry.dispose()
    bottomSandMesh.geometry = new THREE.CylinderGeometry(radius, radius * 0.7, height, 32)
    bottomSandMesh.position.y = -BOTTLE_NECK_Y - height / 2
    bottomSandMesh.visible = height > 0.02
  } else if (bottomSandMesh) {
    bottomSandMesh.visible = false
  }
}

// 物理模拟
function updatePhysics(deltaTime) {
  if (!isRunning) return
  
  const gravity = 9.8 * 0.001 * gravityDirection
  const dummy = new THREE.Object3D()
  
  for (let i = 0; i < sandParticles.length; i++) {
    const particle = sandParticles[i]
    
    if (particle.settled) {
      // 已沉降的沙粒只进行轻微的碰撞检测
      checkCollision(particle)
      continue
    }
    
    // 应用重力
    particle.velocity.y += gravity * deltaTime
    
    // 瓶颈区域 - 限制流量
    if (particle.position.y > -BOTTLE_NECK_Y && particle.position.y < BOTTLE_NECK_Y) {
      // 在瓶颈中，只有少数沙粒能通过
      if (Math.random() > 0.02) {
        // 随机阻挡一些沙粒
        particle.velocity.y *= 0.9
      }
      
      // 限制在瓶颈中的水平移动
      const maxNeckRadius = BOTTLE_NECK_RADIUS - 0.01
      const distFromCenter = Math.sqrt(particle.position.x ** 2 + particle.position.z ** 2)
      if (distFromCenter > maxNeckRadius) {
        const factor = maxNeckRadius / distFromCenter
        particle.position.x *= factor
        particle.position.z *= factor
      }
    }
    
    // 从中心落下的沙粒（模拟沙子从中心落下的效果）
    if (particle.inTop && gravityDirection < 0) {
      // 上腔的沙粒向中心聚集
      const toCenter = new THREE.Vector3(
        -particle.position.x,
        0,
        -particle.position.z
      ).normalize()
      particle.velocity.x += toCenter.x * 0.0005
      particle.velocity.z += toCenter.z * 0.0005
    } else if (!particle.inTop && gravityDirection > 0) {
      // 翻转后，下腔变成上腔
      const toCenter = new THREE.Vector3(
        -particle.position.x,
        0,
        -particle.position.z
      ).normalize()
      particle.velocity.x += toCenter.x * 0.0005
      particle.velocity.z += toCenter.z * 0.0005
    }
    
    // 阻力
    particle.velocity.multiplyScalar(0.995)
    
    // 更新位置
    particle.position.add(particle.velocity.clone().multiplyScalar(deltaTime))
    
    // 碰撞检测
    checkCollision(particle)
    
    // 检查是否从一个腔移动到另一个腔
    const wasInTop = particle.inTop
    if (gravityDirection < 0) {
      // 正常方向：从上到下
      if (particle.position.y < -BOTTLE_NECK_Y && wasInTop) {
        particle.inTop = false
        // 进入下腔后，给予一些随机速度
        particle.velocity.x += (Math.random() - 0.5) * 0.005
        particle.velocity.z += (Math.random() - 0.5) * 0.005
      }
    } else {
      // 翻转方向：从下到上
      if (particle.position.y > BOTTLE_NECK_Y && !wasInTop) {
        particle.inTop = true
        particle.velocity.x += (Math.random() - 0.5) * 0.005
        particle.velocity.z += (Math.random() - 0.5) * 0.005
      }
    }
    
    // 检查是否沉降
    if (Math.abs(particle.velocity.y) < 0.001) {
      // 检查是否在底部或沙堆上
      const { bottomCount } = countSandInChambers()
      const fillRatio = bottomCount / sandParticles.length
      const sandPileHeight = fillRatio * (BOTTLE_NECK_Y - LOWER_CHAMBER_BOTTOM) * 0.8
      const sandPileTop = -BOTTLE_NECK_Y - sandPileHeight
      
      if (gravityDirection < 0 && particle.position.y <= sandPileTop + 0.05) {
        particle.settled = true
        particle.velocity.set(0, 0, 0)
      } else if (gravityDirection > 0) {
        // 翻转后的情况
        const topCount = sandParticles.filter(p => p.inTop).length
        const topFillRatio = topCount / sandParticles.length
        const topSandPileHeight = topFillRatio * (UPPER_CHAMBER_TOP - BOTTLE_NECK_Y) * 0.8
        const topSandPileBottom = BOTTLE_NECK_Y + topSandPileHeight
        
        if (particle.position.y >= topSandPileBottom - 0.05) {
          particle.settled = true
          particle.velocity.set(0, 0, 0)
        }
      }
    }
    
    // 更新实例矩阵
    dummy.position.copy(particle.position)
    dummy.updateMatrix()
    sandMesh.setMatrixAt(i, dummy.matrix)
  }
  
  sandMesh.instanceMatrix.needsUpdate = true
  updateSandPiles()
}

// 初始化 Three.js 场景
function initScene() {
  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a1a)
  scene.fog = new THREE.Fog(0x0a0a1a, 5, 15)
  
  // 创建相机
  camera = new THREE.PerspectiveCamera(
    45,
    containerRef.value.clientWidth / containerRef.value.clientHeight,
    0.1,
    100
  )
  camera.position.set(0, 0, 5)
  
  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ 
    antialias: true,
    alpha: true
  })
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  containerRef.value.appendChild(renderer.domElement)
  
  // 添加轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.minDistance = 3
  controls.maxDistance = 10
  controls.maxPolarAngle = Math.PI
  
  // 添加灯光
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)
  
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.0)
  mainLight.position.set(5, 5, 5)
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
  
  const fillLight = new THREE.DirectionalLight(0x4488ff, 0.5)
  fillLight.position.set(-5, 0, -5)
  scene.add(fillLight)
  
  const rimLight = new THREE.DirectionalLight(0xffaa44, 0.3)
  rimLight.position.set(0, -5, 5)
  scene.add(rimLight)
  
  // 创建沙漏组
  hourglassGroup = new THREE.Group()
  
  // 创建玻璃容器
  const glass = createGlassContainer()
  glass.castShadow = true
  glass.receiveShadow = true
  hourglassGroup.add(glass)
  
  // 添加沙堆
  if (topSandMesh) {
    topSandMesh.castShadow = true
    topSandMesh.receiveShadow = true
    hourglassGroup.add(topSandMesh)
  }
  if (bottomSandMesh) {
    bottomSandMesh.castShadow = true
    bottomSandMesh.receiveShadow = true
    hourglassGroup.add(bottomSandMesh)
  }
  
  // 创建沙粒
  const particles = createSandParticles()
  particles.castShadow = true
  particles.receiveShadow = true
  hourglassGroup.add(particles)
  
  scene.add(hourglassGroup)
  
  // 添加地面
  const groundGeometry = new THREE.PlaneGeometry(20, 20)
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    roughness: 0.8,
    metalness: 0.2
  })
  const ground = new THREE.Mesh(groundGeometry, groundMaterial)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -2.5
  ground.receiveShadow = true
  scene.add(ground)
}

// 动画循环
function animate() {
  animationId = requestAnimationFrame(animate)
  
  // 处理翻转动画
  if (isFlipping) {
    const rotationSpeed = 0.03
    if (Math.abs(targetRotation - currentRotation) > 0.01) {
      const diff = targetRotation - currentRotation
      currentRotation += diff * rotationSpeed
      hourglassGroup.rotation.x = currentRotation
    } else {
      currentRotation = targetRotation
      hourglassGroup.rotation.x = currentRotation
      isFlipping = false
      
      // 翻转后，所有已沉降的沙粒需要重新激活
      for (const particle of sandParticles) {
        particle.settled = false
      }
    }
  }
  
  // 更新物理
  updatePhysics(16) // 假设 60fps
  
  // 更新控制器
  controls.update()
  
  // 渲染
  renderer.render(scene, camera)
}

// 窗口大小调整
function onWindowResize() {
  if (!containerRef.value) return
  camera.aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
}

// 组件挂载时初始化
onMounted(() => {
  initScene()
  animate()
  window.addEventListener('resize', onWindowResize)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
    if (containerRef.value && renderer.domElement) {
      containerRef.value.removeChild(renderer.domElement)
    }
  }
})

// 暴露方法
defineExpose({
  start,
  pause,
  flip,
  reset
})
</script>

<style scoped>
.hourglass-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
