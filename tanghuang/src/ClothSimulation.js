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
    
    // 布料参数
    this.clothWidth = 40
    this.clothHeight = 30
    this.spacing = 15
    this.gravity = 0.5
    this.damping = 0.98
    this.windStrength = 0.05
    this.timestep = 0.5
    
    // 撕裂参数
    this.tearThreshold = 30 // 弹簧断裂伸长阈值
    this.tearSpeed = 20 // 快速划过速度阈值
    this.tearRadius = 1.5 // 撕裂影响半径
    
    // 物理数据
    this.particles = []
    this.springs = []
    this.particlePositions = []
    this.particleColors = []
    this.triangleIndices = []
    
    // 交互状态
    this.isDragging = false
    this.dragParticle = -1
    this.mouseX = 0
    this.mouseY = 0
    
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
    
    // 创建着色器
    const vertexShaderSource = `
      attribute vec3 aPosition;
      attribute vec3 aColor;
      varying vec3 vColor;
      uniform mat4 uProjection;
      uniform mat4 uModelView;
      
      void main() {
        vColor = aColor;
        gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
        gl_PointSize = 2.0;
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
    
    // 设置视图和投影矩阵
    const projection = this.orthographic(0, this.width, this.height, 0, -1, 1)
    const modelView = this.identity()
    
    const projLoc = gl.getUniformLocation(this.program, 'uProjection')
    const mvLoc = gl.getUniformLocation(this.program, 'uModelView')
    
    gl.uniformMatrix4fv(projLoc, false, projection)
    gl.uniformMatrix4fv(mvLoc, false, modelView)
    
    // 启用混合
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
    const startY = 80
    
    // 创建粒子
    for (let y = 0; y < this.clothHeight; y++) {
      for (let x = 0; x < this.clothWidth; x++) {
        const px = startX + x * this.spacing
        const py = startY + y * this.spacing
        
        // 轻微的随机偏移，让布料更自然
        const offsetX = (Math.random() - 0.5) * 2
        const offsetY = (Math.random() - 0.5) * 2
        
        this.particles.push({
          x: px + offsetX,
          y: py + offsetY,
          oldX: px + offsetX,
          oldY: py + offsetY,
          accX: 0,
          accY: 0,
          mass: 1,
          pinned: y === 0, // 顶部行固定
          index: y * this.clothWidth + x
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
    
    // 结构弹簧（水平和垂直）
    for (let y = 0; y < this.clothHeight; y++) {
      for (let x = 0; x < this.clothWidth; x++) {
        const idx = y * this.clothWidth + x
        
        // 水平弹簧
        if (x < this.clothWidth - 1) {
          this.springs.push({
            p1: idx,
            p2: idx + 1,
            restLength: this.spacing,
            stiffness: 0.8,
            broken: false
          })
        }
        
        // 垂直弹簧
        if (y < this.clothHeight - 1) {
          this.springs.push({
            p1: idx,
            p2: idx + this.clothWidth,
            restLength: this.spacing,
            stiffness: 0.8,
            broken: false
          })
        }
      }
    }
    
    // 剪切弹簧（对角线）
    for (let y = 0; y < this.clothHeight - 1; y++) {
      for (let x = 0; x < this.clothWidth - 1; x++) {
        const idx = y * this.clothWidth + x
        const diagonalLength = this.spacing * Math.sqrt(2)
        
        this.springs.push({
          p1: idx,
          p2: idx + this.clothWidth + 1,
          restLength: diagonalLength,
          stiffness: 0.6,
          broken: false
        })
        
        this.springs.push({
          p1: idx + 1,
          p2: idx + this.clothWidth,
          restLength: diagonalLength,
          stiffness: 0.6,
          broken: false
        })
      }
    }
    
    // 弯曲弹簧（间隔一个粒子）
    for (let y = 0; y < this.clothHeight; y++) {
      for (let x = 0; x < this.clothWidth - 2; x++) {
        const idx = y * this.clothWidth + x
        this.springs.push({
          p1: idx,
          p2: idx + 2,
          restLength: this.spacing * 2,
          stiffness: 0.3,
          broken: false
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
          stiffness: 0.3,
          broken: false
        })
      }
    }
  }
  
  update() {
    this.time += 0.016
    
    // 应用风力
    const windX = Math.sin(this.time * 2) * this.windStrength
    const windY = Math.cos(this.time * 1.5) * this.windStrength * 0.5
    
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
      
      // 边界约束
      if (particle.x < 0) particle.x = 0
      if (particle.x > this.width) particle.x = this.width
      if (particle.y < 0) particle.y = 0
      if (particle.y > this.height) particle.y = this.height
    }
    
    // 求解约束
    for (let i = 0; i < 5; i++) {
      this.solveConstraints()
    }
    
    // 处理拖拽
    if (this.isDragging && this.dragParticle >= 0) {
      const particle = this.particles[this.dragParticle]
      if (!particle.pinned) {
        // 柔和的拖拽效果
        const dx = this.mouseX - particle.x
        const dy = this.mouseY - particle.y
        const stiffness = 0.3
        
        // 影响周围的粒子
        const radius = 3
        for (let y = -radius; y <= radius; y++) {
          for (let x = -radius; x <= radius; x++) {
            const idx = this.dragParticle + y * this.clothWidth + x
            if (idx >= 0 && idx < this.particles.length) {
              const p = this.particles[idx]
              if (!p.pinned) {
                const dist = Math.sqrt(x * x + y * y)
                const influence = 1 - dist / (radius + 1)
                p.x += dx * stiffness * influence
                p.y += dy * stiffness * influence
              }
            }
          }
        }
      }
    }
    
    // 检测过度拉伸并撕裂
    this.checkAndTear()
    
    // 更新渲染数据
    this.updateRenderData()
  }
  
  solveConstraints() {
    for (const spring of this.springs) {
      if (spring.broken) continue
      
      const p1 = this.particles[spring.p1]
      const p2 = this.particles[spring.p2]
      
      const dx = p2.x - p1.x
      const dy = p2.y - p1.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance === 0) continue
      
      const diff = (distance - spring.restLength) / distance
      
      // 应用修正
      if (!p1.pinned) {
        p1.x += dx * diff * 0.5 * spring.stiffness
        p1.y += dy * diff * 0.5 * spring.stiffness
      }
      
      if (!p2.pinned) {
        p2.x -= dx * diff * 0.5 * spring.stiffness
        p2.y -= dy * diff * 0.5 * spring.stiffness
      }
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
        if (Math.random() > 0.3) {
          this.breakAdjacentSprings(spring.p1)
        }
        if (Math.random() > 0.3) {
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
    
    // 随机选择1-2个方向
    const numToBreak = Math.floor(Math.random() * 2) + 1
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
    const steps = Math.floor(Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) / 10)
    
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
    const tearIntensity = Math.min(speed / this.tearSpeed, 2)
    
    // 找到并断裂该粒子附近的弹簧
    for (const spring of this.springs) {
      if (spring.broken) continue
      
      const isAdjacent = spring.p1 === particleIndex || spring.p2 === particleIndex
      
      if (isAdjacent && Math.random() < tearIntensity * 0.8) {
        spring.broken = true
        
        // 额外断裂一些相邻弹簧形成不规则边缘
        if (Math.random() > 0.5) {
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
    const maxTension = this.tearThreshold * this.spacing
    
    for (const particle of this.particles) {
      // 基础颜色：淡蓝色
      let r = 0.3 + Math.random() * 0.1
      let g = 0.6 + Math.random() * 0.2
      let b = 0.9 + Math.random() * 0.1
      
      // 基于位置的渐变
      const yRatio = particle.index / this.particles.length
      r *= 0.8 + yRatio * 0.4
      g *= 0.8 + yRatio * 0.4
      b *= 0.9 + yRatio * 0.2
      
      this.particleColors.push(r, g, b)
    }
    
    // 创建三角形索引（只连接未断裂的弹簧）
    for (let y = 0; y < this.clothHeight - 1; y++) {
      for (let x = 0; x < this.clothWidth - 1; x++) {
        const idx = y * this.clothWidth + x
        
        // 检查这个四边形是否应该被渲染
        const hasRightSpring = this.hasActiveSpring(idx, idx + 1)
        const hasBottomSpring = this.hasActiveSpring(idx, idx + this.clothWidth)
        const hasDiagonalSpring = this.hasActiveSpring(idx, idx + this.clothWidth + 1)
        
        // 左上三角形
        if (hasRightSpring && hasBottomSpring) {
          this.triangleIndices.push(idx, idx + 1, idx + this.clothWidth)
        }
        
        // 右下三角形
        const hasRightBottomSpring = this.hasActiveSpring(idx + 1, idx + this.clothWidth + 1)
        const hasBottomRightSpring = this.hasActiveSpring(idx + this.clothWidth, idx + this.clothWidth + 1)
        
        if (hasRightBottomSpring && hasBottomRightSpring) {
          this.triangleIndices.push(idx + 1, idx + this.clothWidth + 1, idx + this.clothWidth)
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
    
    // 清除画布
    gl.clearColor(0.09, 0.13, 0.24, 1.0)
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
    
    // 找到最近的粒子
    let minDist = Infinity
    let closestIdx = -1
    
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i]
      const dx = particle.x - x
      const dy = particle.y - y
      const dist = Math.sqrt(dx * dx + dy * dy)
      
      if (dist < minDist && dist < this.spacing * 2) {
        minDist = dist
        closestIdx = i
      }
    }
    
    this.dragParticle = closestIdx
  }
  
  drag(x, y) {
    this.mouseX = x
    this.mouseY = y
  }
  
  stopDragging() {
    this.isDragging = false
    this.dragParticle = -1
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
