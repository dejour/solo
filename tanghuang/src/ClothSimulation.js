export class ClothSimulation {
  constructor(canvas) {
    this.canvas = canvas
    this.width = 800
    this.height = 600
    this.canvas.width = this.width
    this.canvas.height = this.height
    
    this.gl = null
    this.program = null
    this.positionBuffer = null
    this.colorBuffer = null
    this.indexBuffer = null
    
    // 布料参数 - 更精细的网格
    this.clothWidth = 60
    this.clothHeight = 45
    this.spacing = 10 // 更小的间距，更细腻的网格
    
    // 物理参数 - 更柔软的布料
    this.gravity = 0.35
    this.damping = 0.995 // 更高的阻尼，摆动衰减更慢
    this.windStrength = 0.02
    this.timestep = 0.8
    
    // 弹簧刚度 - 更柔软
    this.structuralStiffness = 0.5
    this.shearStiffness = 0.3
    this.bendStiffness = 0.15
    
    // 撕裂参数
    this.tearThreshold = 15 // 更低的断裂阈值
    this.tearSpeed = 15
    this.tearRadius = 1.2
    
    // 物理数据
    this.particles = []
    this.springs = []
    this.particlePositions = []
    this.particleColors = []
    this.triangleIndices = []
    
    // 交互状态
    this.isDragging = false
    this.dragParticle = -1
    this.dragParticles = [] // 多个拖拽点
    this.mouseX = 0
    this.mouseY = 0
    this.prevMouseX = 0
    this.prevMouseY = 0
    
    // 动画时间
    this.time = 0
  }
  
  init() {
    this.initWebGL()
    this.createCloth()
    this.initBuffers()
  }
  
  initWebGL() {
    const gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl')
    if (!gl) {
      alert('WebGL not supported')
      return
    }
    this.gl = gl
    
    const vertexShaderSource = `
      attribute vec3 aPosition;
      attribute vec3 aColor;
      varying vec3 vColor;
      uniform mat4 uProjection;
      uniform mat4 uModelView;
      
      void main() {
        vColor = aColor;
        gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
      }
    `
    
    const fragmentShaderSource = `
      precision mediump float;
      varying vec3 vColor;
      
      void main() {
        gl_FragColor = vec4(vColor, 1.0);
      }
    `
    
    const vertexShader = this.createShader(gl.VERTEX_SHADER, vertexShaderSource)
    const fragmentShader = this.createShader(gl.FRAGMENT_SHADER, fragmentShaderSource)
    
    this.program = gl.createProgram()
    gl.attachShader(this.program, vertexShader)
    gl.attachShader(this.program, fragmentShader)
    gl.linkProgram(this.program)
    
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      console.error('Unable to initialize the shader program:', gl.getProgramInfoLog(this.program))
      return
    }
    
    gl.useProgram(this.program)
    
    const projection = this.orthographic(0, this.width, this.height, 0, -1, 1)
    const modelView = this.identity()
    
    const projLoc = gl.getUniformLocation(this.program, 'uProjection')
    const mvLoc = gl.getUniformLocation(this.program, 'uModelView')
    
    gl.uniformMatrix4fv(projLoc, false, projection)
    gl.uniformMatrix4fv(mvLoc, false, modelView)
    
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  }
  
  createShader(type, source) {
    const gl = this.gl
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('An error occurred compiling the shaders:', gl.getShaderInfoLog(shader))
      gl.deleteShader(shader)
      return null
    }
    
    return shader
  }
  
  orthographic(left, right, bottom, top, near, far) {
    const lr = 1 / (left - right)
    const bt = 1 / (bottom - top)
    const nf = 1 / (near - far)
    
    return new Float32Array([
      -2 * lr, 0, 0, 0,
      0, -2 * bt, 0, 0,
      0, 0, 2 * nf, 0,
      (left + right) * lr, (top + bottom) * bt, (far + near) * nf, 1
    ])
  }
  
  identity() {
    return new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ])
  }
  
  createCloth() {
    const startX = (this.width - (this.clothWidth - 1) * this.spacing) / 2
    const startY = 60
    
    // 创建粒子
    for (let y = 0; y < this.clothHeight; y++) {
      for (let x = 0; x < this.clothWidth; x++) {
        const px = startX + x * this.spacing
        const py = startY + y * this.spacing
        
        // 更自然的初始偏移 - 模拟布料被轻微扰动
        const offsetX = (Math.random() - 0.5) * 3
        const offsetY = (Math.random() - 0.5) * 2 + y * 0.1 // 下方更松散
        
        // 初始速度 - 让布料有自然的摆动
        const velX = (Math.random() - 0.5) * 0.5
        const velY = Math.random() * 0.3
        
        this.particles.push({
          x: px + offsetX,
          y: py + offsetY,
          oldX: px + offsetX - velX,
          oldY: py + offsetY - velY,
          accX: 0,
          accY: 0,
          mass: 1,
          pinned: y === 0 && (x % 5 === 0 || x === this.clothWidth - 1), // 间隔固定点，更自然下垂
          index: y * this.clothWidth + x,
          originalX: px,
          originalY: py
        })
      }
    }
    
    // 创建弹簧
    this.createSprings()
    
    // 初始化渲染数据
    this.updateRenderData()
  }
  
  createSprings() {
    this.springs = []
    
    // 结构弹簧（水平和垂直）- 更柔软
    for (let y = 0; y < this.clothHeight; y++) {
      for (let x = 0; x < this.clothWidth; x++) {
        const idx = y * this.clothWidth + x
        
        // 水平弹簧
        if (x < this.clothWidth - 1) {
          this.springs.push({
            p1: idx,
            p2: idx + 1,
            restLength: this.spacing,
            stiffness: this.structuralStiffness,
            broken: false,
            type: 'structural'
          })
        }
        
        // 垂直弹簧
        if (y < this.clothHeight - 1) {
          // 垂直方向稍微硬一点，支撑布料
          this.springs.push({
            p1: idx,
            p2: idx + this.clothWidth,
            restLength: this.spacing,
            stiffness: this.structuralStiffness * 1.2,
            broken: false,
            type: 'structural'
          })
        }
      }
    }
    
    // 剪切弹簧（对角线）- 更柔软，更容易产生褶皱
    for (let y = 0; y < this.clothHeight - 1; y++) {
      for (let x = 0; x < this.clothWidth - 1; x++) {
        const idx = y * this.clothWidth + x
        const diagonalLength = this.spacing * Math.sqrt(2)
        
        this.springs.push({
          p1: idx,
          p2: idx + this.clothWidth + 1,
          restLength: diagonalLength,
          stiffness: this.shearStiffness,
          broken: false,
          type: 'shear'
        })
        
        this.springs.push({
          p1: idx + 1,
          p2: idx + this.clothWidth,
          restLength: diagonalLength,
          stiffness: this.shearStiffness,
          broken: false,
          type: 'shear'
        })
      }
    }
    
    // 弯曲弹簧 - 非常柔软，允许自然褶皱
    for (let y = 0; y < this.clothHeight; y++) {
      for (let x = 0; x < this.clothWidth - 2; x++) {
        const idx = y * this.clothWidth + x
        this.springs.push({
          p1: idx,
          p2: idx + 2,
          restLength: this.spacing * 2,
          stiffness: this.bendStiffness,
          broken: false,
          type: 'bend'
        })
      }
    }
    
    for (let y = 0; y < this.clothHeight - 2; y++) {
      for (let x = 0; x < this.clothWidth; x++) {
        const idx = y * this.clothWidth + x
        this.springs.push({
          p1: idx,
          p2: idx + this.clothWidth * 2,
          restLength: this.spacing * 2,
          stiffness: this.bendStiffness,
          broken: false,
          type: 'bend'
        })
      }
    }
  }
  
  update() {
    this.time += 0.016
    
    // 风力 - 更柔和的变化
    const windX = Math.sin(this.time * 1.5) * this.windStrength
    const windY = Math.cos(this.time * 1.2) * this.windStrength * 0.3
    
    // 更新粒子位置（Verlet积分）
    for (const particle of this.particles) {
      if (particle.pinned) continue
      
      const vx = (particle.x - particle.oldX) * this.damping
      const vy = (particle.y - particle.oldY) * this.damping
      
      particle.oldX = particle.x
      particle.oldY = particle.y
      
      // 应用重力和风力
      particle.accY += this.gravity
      particle.accX += windX
      particle.accY += windY
      
      // 更新位置
      particle.x += vx + particle.accX * this.timestep * this.timestep
      particle.y += vy + particle.accY * this.timestep * this.timestep
      
      // 重置加速度
      particle.accX = 0
      particle.accY = 0
      
      // 边界约束 - 更柔和
      if (particle.x < 5) {
        particle.x = 5
        particle.oldX = particle.x + vx * 0.5
      }
      if (particle.x > this.width - 5) {
        particle.x = this.width - 5
        particle.oldX = particle.x + vx * 0.5
      }
      if (particle.y < 5) {
        particle.y = 5
        particle.oldY = particle.y + vy * 0.5
      }
      if (particle.y > this.height - 5) {
        particle.y = this.height - 5
        particle.oldY = particle.y + vy * 0.5
      }
    }
    
    // 求解约束 - 更少的迭代次数，更自然
    for (let i = 0; i < 3; i++) {
      this.solveConstraints()
    }
    
    // 处理拖拽
    if (this.isDragging && this.dragParticles.length > 0) {
      this.applyDragForce()
    }
    
    // 检测过度拉伸并撕裂
    this.checkAndTear()
    
    // 更新渲染数据
    this.updateRenderData()
    
    // 保存鼠标位置
    this.prevMouseX = this.mouseX
    this.prevMouseY = this.mouseY
  }
  
  solveConstraints() {
    // 按类型分组处理，结构弹簧先处理
    const structuralSprings = []
    const shearSprings = []
    const bendSprings = []
    
    for (const spring of this.springs) {
      if (spring.broken) continue
      
      if (spring.type === 'structural') {
        structuralSprings.push(spring)
      } else if (spring.type === 'shear') {
        shearSprings.push(spring)
      } else {
        bendSprings.push(spring)
      }
    }
    
    // 先处理结构弹簧（支撑结构）
    for (const spring of structuralSprings) {
      this.applySpringConstraint(spring)
    }
    
    // 然后处理剪切弹簧
    for (const spring of shearSprings) {
      this.applySpringConstraint(spring)
    }
    
    // 最后处理弯曲弹簧（最柔软）
    for (const spring of bendSprings) {
      this.applySpringConstraint(spring)
    }
  }
  
  applySpringConstraint(spring) {
    const p1 = this.particles[spring.p1]
    const p2 = this.particles[spring.p2]
    
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance === 0) return
    
    const diff = (distance - spring.restLength) / distance
    
    // 更柔和的约束应用
    const correctionFactor = 0.5 * spring.stiffness
    
    if (!p1.pinned) {
      p1.x += dx * diff * correctionFactor
      p1.y += dy * diff * correctionFactor
    }
    
    if (!p2.pinned) {
      p2.x -= dx * diff * correctionFactor
      p2.y -= dy * diff * correctionFactor
    }
  }
  
  applyDragForce() {
    const mouseDX = this.mouseX - this.prevMouseX
    const mouseDY = this.mouseY - this.prevMouseY
    const mouseSpeed = Math.sqrt(mouseDX * mouseDX + mouseDY * mouseDY)
    
    // 基于速度的拖拽力
    const dragStrength = Math.min(mouseSpeed * 0.05, 2)
    
    for (const info of this.dragParticles) {
      const particle = this.particles[info.index]
      if (particle.pinned) continue
      
      const dx = this.mouseX - particle.x
      const dy = this.mouseY - particle.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      
      // 距离衰减 - 只影响附近区域
      const maxInfluenceDist = this.spacing * 4 // 更小的影响半径
      if (dist > maxInfluenceDist) continue
      
      const influence = 1 - dist / maxInfluenceDist
      const springForce = 0.3 // 更柔和的拖拽
      
      // 应用弹性拖拽力
      const forceX = dx * springForce * influence * dragStrength
      const forceY = dy * springForce * influence * dragStrength
      
      particle.x += forceX
      particle.y += forceY
      
      // 同时影响速度（Verlet积分）
      particle.oldX += forceX * 0.5
      particle.oldY += forceY * 0.5
    }
  }
  
  checkAndTear() {
    for (const spring of this.springs) {
      if (spring.broken) continue
      
      const p1 = this.particles[spring.p1]
      const p2 = this.particles[spring.p2]
      
      const dx = p2.x - p1.x
      const dy = p2.y - p1.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      // 检查是否超过断裂阈值
      if (distance > spring.restLength * this.tearThreshold) {
        spring.broken = true
        
        // 不规则撕裂：额外断裂一些相邻弹簧
        if (Math.random() > 0.4) {
          this.breakAdjacentSprings(spring.p1)
        }
        if (Math.random() > 0.4) {
          this.breakAdjacentSprings(spring.p2)
        }
      }
    }
  }
  
  breakAdjacentSprings(particleIndex) {
    const x = particleIndex % this.clothWidth
    const y = Math.floor(particleIndex / this.clothWidth)
    
    // 随机选择相邻弹簧断裂
    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ]
    
    // 随机选择1-3个方向，更不规则
    const numToBreak = Math.floor(Math.random() * 3) + 1
    for (let i = 0; i < numToBreak; i++) {
      const dir = directions[Math.floor(Math.random() * directions.length)]
      const nx = x + dir.dx
      const ny = y + dir.dy
      
      if (nx >= 0 && nx < this.clothWidth && ny >= 0 && ny < this.clothHeight) {
        const neighborIdx = ny * this.clothWidth + nx
        for (const spring of this.springs) {
          if (!spring.broken && 
              ((spring.p1 === particleIndex && spring.p2 === neighborIdx) ||
               (spring.p1 === neighborIdx && spring.p2 === particleIndex))) {
            spring.broken = true
            break
          }
        }
      }
    }
  }
  
  tearAlongLine(x1, y1, x2, y2, speed) {
    // 计算线段上的点
    const steps = Math.floor(Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) / 8)
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const px = x1 + (x2 - x1) * t
      const py = y1 + (y2 - y1) * t
      
      // 找到附近的粒子
      for (const particle of this.particles) {
        const dx = particle.x - px
        const dy = particle.y - py
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        if (dist < this.spacing * this.tearRadius) {
          // 撕裂效果：断裂附近的弹簧
          this.tearAtPoint(particle.index, speed)
        }
      }
    }
  }
  
  tearAtPoint(particleIndex, speed) {
    // 基于速度决定撕裂强度
    const tearIntensity = Math.min(speed / this.tearSpeed, 2.5)
    
    // 找到并断裂该粒子附近的弹簧
    for (const spring of this.springs) {
      if (spring.broken) continue
      
      const isAdjacent = spring.p1 === particleIndex || spring.p2 === particleIndex
      
      if (isAdjacent && Math.random() < tearIntensity * 0.7) {
        spring.broken = true
        
        // 额外断裂一些相邻弹簧形成不规则边缘
        if (Math.random() > 0.4) {
          const otherIdx = spring.p1 === particleIndex ? spring.p2 : spring.p1
          this.breakAdjacentSprings(otherIdx)
        }
      }
    }
  }
  
  updateRenderData() {
    this.particlePositions = []
    this.particleColors = []
    this.triangleIndices = []
    
    // 计算每个粒子的颜色（基于拉伸和位置）
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i]
      
      // 基础颜色：淡蓝色，有细微变化
      let r = 0.35 + Math.sin(i * 0.1) * 0.05
      let g = 0.65 + Math.cos(i * 0.07) * 0.08
      let b = 0.95 + Math.sin(i * 0.05) * 0.05
      
      // 基于垂直位置的渐变 - 下方更深
      const y = Math.floor(i / this.clothWidth)
      const yRatio = y / this.clothHeight
      r *= 0.85 + yRatio * 0.3
      g *= 0.85 + yRatio * 0.25
      b *= 0.9 + yRatio * 0.15
      
      // 固定点稍微亮一点
      if (particle.pinned) {
        r *= 1.2
        g *= 1.2
        b *= 1.1
      }
      
      this.particleColors.push(r, g, b)
    }
    
    // 创建三角形索引（只连接未断裂的弹簧）
    for (let y = 0; y < this.clothHeight - 1; y++) {
      for (let x = 0; x < this.clothWidth - 1; x++) {
        const idx = y * this.clothWidth + x
        const idxRight = idx + 1
        const idxBottom = idx + this.clothWidth
        const idxBottomRight = idxBottom + 1
        
        // 左上三角形
        const hasRight = this.hasActiveSpring(idx, idxRight)
        const hasBottom = this.hasActiveSpring(idx, idxBottom)
        
        if (hasRight && hasBottom) {
          this.triangleIndices.push(idx, idxRight, idxBottom)
        }
        
        // 右下三角形
        const hasRightBottom = this.hasActiveSpring(idxRight, idxBottomRight)
        const hasBottomRight = this.hasActiveSpring(idxBottom, idxBottomRight)
        
        if (hasRightBottom && hasBottomRight) {
          this.triangleIndices.push(idxRight, idxBottomRight, idxBottom)
        }
      }
    }
    
    // 准备顶点位置
    for (const particle of this.particles) {
      this.particlePositions.push(particle.x, particle.y, 0)
    }
  }
  
  hasActiveSpring(p1, p2) {
    for (const spring of this.springs) {
      if (!spring.broken && 
          ((spring.p1 === p1 && spring.p2 === p2) || 
           (spring.p1 === p2 && spring.p2 === p1))) {
        return true
      }
    }
    return false
  }
  
  initBuffers() {
    const gl = this.gl
    
    this.positionBuffer = gl.createBuffer()
    this.colorBuffer = gl.createBuffer()
    this.indexBuffer = gl.createBuffer()
  }
  
  render() {
    if (!this.gl || !this.program) return
    
    const gl = this.gl
    
    // 清除画布 - 深色背景
    gl.clearColor(0.08, 0.1, 0.18, 1.0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    
    // 更新缓冲区
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.particlePositions), gl.DYNAMIC_DRAW)
    
    const posLoc = gl.getAttribLocation(this.program, 'aPosition')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0)
    
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colorBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.particleColors), gl.DYNAMIC_DRAW)
    
    const colorLoc = gl.getAttribLocation(this.program, 'aColor')
    gl.enableVertexAttribArray(colorLoc)
    gl.vertexAttribPointer(colorLoc, 3, gl.FLOAT, false, 0, 0)
    
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.triangleIndices), gl.DYNAMIC_DRAW)
    
    // 绘制
    gl.drawElements(gl.TRIANGLES, this.triangleIndices.length, gl.UNSIGNED_SHORT, 0)
  }
  
  startDragging(x, y) {
    this.isDragging = true
    this.mouseX = x
    this.mouseY = y
    this.prevMouseX = x
    this.prevMouseY = y
    
    // 找到所有附近的粒子，而不仅仅是最近的
    this.dragParticles = []
    
    const maxDist = this.spacing * 3 // 更小的拖拽起始区域
    
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i]
      const dx = particle.x - x
      const dy = particle.y - y
      const dist = Math.sqrt(dx * dx + dy * dy)
      
      if (dist < maxDist) {
        this.dragParticles.push({
          index: i,
          originalDist: dist
        })
      }
    }
    
    // 按距离排序，最近的优先
    this.dragParticles.sort((a, b) => a.originalDist - b.originalDist)
  }
  
  drag(x, y) {
    this.mouseX = x
    this.mouseY = y
  }
  
  stopDragging() {
    this.isDragging = false
    this.dragParticles = []
  }
  
  dispose() {
    if (this.gl) {
      if (this.positionBuffer) this.gl.deleteBuffer(this.positionBuffer)
      if (this.colorBuffer) this.gl.deleteBuffer(this.colorBuffer)
      if (this.indexBuffer) this.gl.deleteBuffer(this.indexBuffer)
      if (this.program) this.gl.deleteProgram(this.program)
    }
  }
}
