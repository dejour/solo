import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

class HourglassEngine {
  constructor(container) {
    this.container = container
    this.scene = null
    this.camera = null
    this.renderer = null
    this.controls = null
    this.hourglassGroup = null
    this.sandParticles = []
    this.sandMesh = null
    this.animationId = null
    this.isRunning = false
    this.isFlipping = false
    this.targetRotation = 0
    this.currentRotation = 0
    this.lastTime = 0
    
    this.PARAMS = {
      totalHeight: 4.0,
      upperChamberTopRadius: 1.0,
      upperChamberHeight: 1.6,
      neckRadius: 0.08,
      neckHeight: 0.2,
      lowerChamberBottomRadius: 1.0,
      lowerChamberHeight: 1.6,
      glassThickness: 0.02,
      sandParticleRadius: 0.02,
      sandParticleCount: 1200,
      gravity: 40.0,
      friction: 0.99,
      bounce: 0.15
    }
    
    this.UPPER_TOP = this.PARAMS.upperChamberHeight + this.PARAMS.neckHeight / 2
    this.NECK_TOP = this.PARAMS.neckHeight / 2
    this.NECK_BOTTOM = -this.PARAMS.neckHeight / 2
    this.LOWER_BOTTOM = -this.PARAMS.lowerChamberHeight - this.PARAMS.neckHeight / 2
    
    this.init()
  }
  
  init() {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x0a0a1a)
    
    this.camera = new THREE.PerspectiveCamera(
      45,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      100
    )
    this.camera.position.set(0, 0, 8)
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.container.appendChild(this.renderer.domElement)
    
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.minDistance = 5
    this.controls.maxDistance = 15
    this.controls.target.set(0, 0, 0)
    
    this.setupLights()
    this.createHourglass()
    this.animate(0)
  }
  
  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambientLight)
    
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5)
    mainLight.position.set(3, 6, 4)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.width = 2048
    mainLight.shadow.mapSize.height = 2048
    mainLight.shadow.camera.near = 0.5
    mainLight.shadow.camera.far = 50
    mainLight.shadow.camera.left = -5
    mainLight.shadow.camera.right = 5
    mainLight.shadow.camera.top = 5
    mainLight.shadow.camera.bottom = -5
    this.scene.add(mainLight)
    
    const fillLight = new THREE.DirectionalLight(0x6699ff, 0.4)
    fillLight.position.set(-4, 2, -3)
    this.scene.add(fillLight)
    
    const rimLight = new THREE.DirectionalLight(0xffaa44, 0.3)
    rimLight.position.set(0, -3, 5)
    this.scene.add(rimLight)
  }
  
  getInnerRadiusAtLocalY(localY) {
    if (localY > this.UPPER_TOP || localY < this.LOWER_BOTTOM) {
      return 0
    }
    
    if (localY >= this.NECK_TOP) {
      const t = (localY - this.NECK_TOP) / (this.UPPER_TOP - this.NECK_TOP)
      return this.PARAMS.neckRadius + (this.PARAMS.upperChamberTopRadius - this.PARAMS.neckRadius) * t
    }
    
    if (localY >= this.NECK_BOTTOM && localY < this.NECK_TOP) {
      return this.PARAMS.neckRadius
    }
    
    const t = (localY - this.LOWER_BOTTOM) / (this.NECK_BOTTOM - this.LOWER_BOTTOM)
    return this.PARAMS.neckRadius + (this.PARAMS.lowerChamberBottomRadius - this.PARAMS.neckRadius) * (1 - t)
  }
  
  createHourglassShape() {
    const points = []
    
    points.push(new THREE.Vector2(0, this.UPPER_TOP + this.PARAMS.glassThickness + 0.05))
    
    const topFrameRadius = this.PARAMS.upperChamberTopRadius + this.PARAMS.glassThickness + 0.05
    points.push(new THREE.Vector2(topFrameRadius, this.UPPER_TOP + this.PARAMS.glassThickness + 0.05))
    points.push(new THREE.Vector2(topFrameRadius, this.UPPER_TOP + this.PARAMS.glassThickness))
    
    const topRadius = this.getInnerRadiusAtLocalY(this.UPPER_TOP) + this.PARAMS.glassThickness
    points.push(new THREE.Vector2(topRadius, this.UPPER_TOP))
    
    for (let i = 1; i <= 30; i++) {
      const t = i / 30
      const y = this.UPPER_TOP - t * (this.UPPER_TOP - this.NECK_TOP)
      const radius = this.getInnerRadiusAtLocalY(y) + this.PARAMS.glassThickness
      points.push(new THREE.Vector2(radius, y))
    }
    
    for (let i = 1; i <= 10; i++) {
      const t = i / 10
      const y = this.NECK_TOP - t * (this.NECK_TOP - this.NECK_BOTTOM)
      const radius = this.getInnerRadiusAtLocalY(y) + this.PARAMS.glassThickness
      points.push(new THREE.Vector2(radius, y))
    }
    
    for (let i = 1; i <= 30; i++) {
      const t = i / 30
      const y = this.NECK_BOTTOM - t * (this.NECK_BOTTOM - this.LOWER_BOTTOM)
      const radius = this.getInnerRadiusAtLocalY(y) + this.PARAMS.glassThickness
      points.push(new THREE.Vector2(radius, y))
    }
    
    const bottomRadius = this.getInnerRadiusAtLocalY(this.LOWER_BOTTOM) + this.PARAMS.glassThickness
    points.push(new THREE.Vector2(bottomRadius, this.LOWER_BOTTOM))
    
    const bottomFrameRadius = this.PARAMS.lowerChamberBottomRadius + this.PARAMS.glassThickness + 0.05
    points.push(new THREE.Vector2(bottomFrameRadius, this.LOWER_BOTTOM - this.PARAMS.glassThickness))
    points.push(new THREE.Vector2(bottomFrameRadius, this.LOWER_BOTTOM - this.PARAMS.glassThickness - 0.05))
    
    points.push(new THREE.Vector2(0, this.LOWER_BOTTOM - this.PARAMS.glassThickness - 0.05))
    
    return points
  }
  
  createHourglass() {
    this.hourglassGroup = new THREE.Group()
    
    const points = this.createHourglassShape()
    const geometry = new THREE.LatheGeometry(points, 80)
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x99ddff,
      transparent: true,
      opacity: 0.15,
      transmission: 0.95,
      roughness: 0.02,
      metalness: 0.0,
      ior: 1.5,
      thickness: 0.08,
      specularIntensity: 2.0,
      specularColor: 0xffffff,
      envMapIntensity: 2.0,
      side: THREE.DoubleSide,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    })
    
    const glassMesh = new THREE.Mesh(geometry, glassMaterial)
    glassMesh.castShadow = true
    glassMesh.receiveShadow = true
    this.hourglassGroup.add(glassMesh)
    
    const frameGeometry = new THREE.CylinderGeometry(
      this.PARAMS.upperChamberTopRadius + this.PARAMS.glassThickness + 0.08,
      this.PARAMS.upperChamberTopRadius + this.PARAMS.glassThickness + 0.08,
      0.1,
      80
    )
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x886644,
      roughness: 0.6,
      metalness: 0.4
    })
    
    const topFrame = new THREE.Mesh(frameGeometry, frameMaterial)
    topFrame.position.y = this.UPPER_TOP + this.PARAMS.glassThickness + 0.05
    topFrame.castShadow = true
    this.hourglassGroup.add(topFrame)
    
    const bottomFrame = new THREE.Mesh(frameGeometry, frameMaterial)
    bottomFrame.position.y = this.LOWER_BOTTOM - this.PARAMS.glassThickness - 0.05
    bottomFrame.castShadow = true
    this.hourglassGroup.add(bottomFrame)
    
    this.createSandParticles()
    
    this.scene.add(this.hourglassGroup)
  }
  
  createSandParticles() {
    const geometry = new THREE.SphereGeometry(this.PARAMS.sandParticleRadius, 8, 6)
    const material = new THREE.MeshStandardMaterial({
      color: 0xf5d742,
      roughness: 0.8,
      metalness: 0.0,
      emissive: 0x332200,
      emissiveIntensity: 0.15
    })
    this.sandMesh = new THREE.InstancedMesh(geometry, material, this.PARAMS.sandParticleCount)
    this.sandMesh.castShadow = true
    this.sandMesh.receiveShadow = true
    
    this.hourglassGroup.add(this.sandMesh)
    
    this.initSandParticles()
  }
  
  initSandParticles() {
    if (!this.sandMesh) return
    const dummy = new THREE.Object3D()
    this.sandParticles = []
    
    for (let i = 0; i < this.PARAMS.sandParticleCount; i++) {
      const particle = {
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3()
      }
      
      const normalizedHeight = Math.random()
      const localY = this.NECK_TOP + normalizedHeight * (this.UPPER_TOP - this.NECK_TOP - 0.2)
      const maxRadius = this.getInnerRadiusAtLocalY(localY) - this.PARAMS.sandParticleRadius - 0.03
      const radius = Math.sqrt(Math.random()) * maxRadius
      const angle = Math.random() * Math.PI * 2
      
      particle.position.set(
        Math.cos(angle) * radius,
        localY,
        Math.sin(angle) * radius
      )
      
      particle.velocity.set(
        (Math.random() - 0.5) * 0.02,
        0,
        (Math.random() - 0.5) * 0.02
      )
      
      this.sandParticles.push(particle)
      
      dummy.position.copy(particle.position)
      dummy.updateMatrix()
      this.sandMesh.setMatrixAt(i, dummy.matrix)
    }
    
    this.sandMesh.instanceMatrix.needsUpdate = true
  }
  
  getLocalGravityDirection() {
    const rotationX = this.currentRotation
    const localGravityX = 0
    const localGravityY = -Math.cos(rotationX)
    const localGravityZ = -Math.sin(rotationX)
    
    return new THREE.Vector3(localGravityX, localGravityY, localGravityZ)
  }
  
  checkWallCollision(particle) {
    const pos = particle.position
    const vel = particle.velocity
    const pRadius = this.PARAMS.sandParticleRadius
    const localGravity = this.getLocalGravityDirection()
    
    if (localGravity.y < 0) {
      if (pos.y > this.UPPER_TOP - pRadius) {
        pos.y = this.UPPER_TOP - pRadius
        vel.y = -Math.abs(vel.y) * this.PARAMS.bounce
      }
      
      if (pos.y < this.LOWER_BOTTOM + pRadius) {
        pos.y = this.LOWER_BOTTOM + pRadius
        if (Math.abs(vel.y) > 0.1) {
          vel.y = Math.abs(vel.y) * this.PARAMS.bounce
        } else {
          vel.y = 0
          vel.x *= 0.3
          vel.z *= 0.3
        }
      }
    } else {
      if (pos.y < this.LOWER_BOTTOM + pRadius) {
        pos.y = this.LOWER_BOTTOM + pRadius
        vel.y = Math.abs(vel.y) * this.PARAMS.bounce
      }
      
      if (pos.y > this.UPPER_TOP - pRadius) {
        pos.y = this.UPPER_TOP - pRadius
        if (Math.abs(vel.y) > 0.1) {
          vel.y = -Math.abs(vel.y) * this.PARAMS.bounce
        } else {
          vel.y = 0
          vel.x *= 0.3
          vel.z *= 0.3
        }
      }
    }
    
    const innerRadius = this.getInnerRadiusAtLocalY(pos.y)
    if (innerRadius <= 0) {
      return
    }
    
    const distFromAxis = Math.sqrt(pos.x * pos.x + pos.z * pos.z)
    const maxDist = innerRadius - pRadius
    
    if (distFromAxis > maxDist) {
      if (distFromAxis > 0.0001) {
        const nx = -pos.x / distFromAxis
        const nz = -pos.z / distFromAxis
        
        const normal = new THREE.Vector3(nx, 0, nz).normalize()
        const dot = vel.dot(normal)
        
        if (dot < 0) {
          vel.sub(normal.clone().multiplyScalar(2 * dot))
          vel.multiplyScalar(0.5)
        }
        
        const pushFactor = maxDist / distFromAxis
        pos.x *= pushFactor
        pos.z *= pushFactor
      }
    }
  }
  
  updatePhysics(deltaTime) {
    if (!this.isRunning || !this.sandMesh || this.isFlipping) return
    
    const dummy = new THREE.Object3D()
    const dt = deltaTime * 0.001
    const localGravity = this.getLocalGravityDirection()
    const gravityMagnitude = this.PARAMS.gravity
    const pRadius = this.PARAMS.sandParticleRadius
    
    for (let i = 0; i < this.sandParticles.length; i++) {
      const particle = this.sandParticles[i]
      const pos = particle.position
      const vel = particle.velocity
      
      vel.x += localGravity.x * gravityMagnitude * dt
      vel.y += localGravity.y * gravityMagnitude * dt
      vel.z += localGravity.z * gravityMagnitude * dt
      
      vel.x *= this.PARAMS.friction
      vel.y *= this.PARAMS.friction
      vel.z *= this.PARAMS.friction
      
      if (pos.y > this.NECK_BOTTOM - 0.05 && pos.y < this.NECK_TOP + 0.05) {
        const distFromAxis = Math.sqrt(pos.x * pos.x + pos.z * pos.z)
        
        if (distFromAxis > 0.0001) {
          const pullStrength = 25.0
          const pullX = (-pos.x / distFromAxis) * pullStrength * dt
          const pullZ = (-pos.z / distFromAxis) * pullStrength * dt
          
          vel.x += pullX
          vel.z += pullZ
        }
        
        const maxSpeed = 15.0
        const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y + vel.z * vel.z)
        if (speed > maxSpeed) {
          const factor = maxSpeed / speed
          vel.multiplyScalar(factor)
        }
      }
      
      if (localGravity.y < -0.1) {
        if (pos.y > this.NECK_TOP) {
          const distFromAxis = Math.sqrt(pos.x * pos.x + pos.z * pos.z)
          if (distFromAxis > 0.0001) {
            const pullStrength = 15.0
            const pullX = (-pos.x / distFromAxis) * pullStrength * dt
            const pullZ = (-pos.z / distFromAxis) * pullStrength * dt
            
            vel.x += pullX
            vel.z += pullZ
          }
        }
      }
      
      if (localGravity.y > 0.1) {
        if (pos.y < this.NECK_BOTTOM) {
          const distFromAxis = Math.sqrt(pos.x * pos.x + pos.z * pos.z)
          if (distFromAxis > 0.0001) {
            const pullStrength = 15.0
            const pullX = (-pos.x / distFromAxis) * pullStrength * dt
            const pullZ = (-pos.z / distFromAxis) * pullStrength * dt
            
            vel.x += pullX
            vel.z += pullZ
          }
        }
      }
      
      pos.x += vel.x * dt
      pos.y += vel.y * dt
      pos.z += vel.z * dt
      
      this.checkWallCollision(particle)
      
      dummy.position.copy(pos)
      dummy.updateMatrix()
      this.sandMesh.setMatrixAt(i, dummy.matrix)
    }
    
    this.sandMesh.instanceMatrix.needsUpdate = true
  }
  
  animate(time) {
    this.animationId = requestAnimationFrame(() => this.animate(performance.now()))
    
    const deltaTime = time - this.lastTime
    this.lastTime = time
    
    if (this.isFlipping) {
      const rotationSpeed = 0.025
      if (Math.abs(this.targetRotation - this.currentRotation) > 0.001) {
        const diff = this.targetRotation - this.currentRotation
        this.currentRotation += diff * rotationSpeed
        this.hourglassGroup.rotation.x = this.currentRotation
      } else {
        this.currentRotation = this.targetRotation
        this.hourglassGroup.rotation.x = this.currentRotation
        this.isFlipping = false
      }
    }
    
    this.updatePhysics(Math.min(deltaTime, 32))
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }
  
  start() {
    this.isRunning = true
  }
  
  pause() {
    this.isRunning = false
  }
  
  flip() {
    if (this.isFlipping) return
    
    this.isFlipping = true
    this.targetRotation += Math.PI
  }
  
  reset() {
    this.isRunning = false
    this.isFlipping = false
    this.targetRotation = 0
    this.currentRotation = 0
    if (this.hourglassGroup) {
      this.hourglassGroup.rotation.x = 0
    }
    this.initSandParticles()
  }
  
  resize() {
    if (!this.container) return
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
  }
  
  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    if (this.renderer) {
      this.renderer.dispose()
      if (this.container && this.renderer.domElement) {
        this.container.removeChild(this.renderer.domElement)
      }
    }
  }
}

export default HourglassEngine
