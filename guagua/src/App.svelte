<script>
  import { onMount, onDestroy } from 'svelte';

  // 碱基对类型
  const basePairs = [
    { left: 'A', right: 'T', color: '#FF6B6B', label: 'A-T' },
    { left: 'T', right: 'A', color: '#FF6B6B', label: 'A-T' },
    { left: 'C', right: 'G', color: '#4ECDC4', label: 'C-G' },
    { left: 'G', right: 'C', color: '#4ECDC4', label: 'C-G' }
  ];

  // DNA 配置
  const config = {
    totalBasePairs: 20,
    radius: 80,
    turns: 3,
    strandWidth: 6,
    baseWidth: 4,
    baseLength: 50,
    height: 400
  };

  // 状态
  let rotationY = 0;
  let rotationX = 0.3;
  let isPaused = false;
  let selectedBase = null;
  let canvas;
  let ctx;
  let animationId;
  
  // 拖拽状态
  let isDragging = false;
  let lastMouseX = 0;
  let lastMouseY = 0;

  // 生成碱基对数据
  const bases = [];
  for (let i = 0; i < config.totalBasePairs; i++) {
    const pairType = basePairs[Math.floor(Math.random() * basePairs.length)];
    const angle = (i / config.totalBasePairs) * config.turns * Math.PI * 2;
    const y = (i / config.totalBasePairs) * config.height - config.height / 2;
    
    bases.push({
      id: i,
      leftBase: pairType.left,
      rightBase: pairType.right,
      color: pairType.color,
      label: pairType.label,
      angle,
      y,
      isSelected: false
    });
  }

  // 3D 旋转
  function rotatePoint(x, y, z, rotY, rotX) {
    // Y 轴旋转
    const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
    const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
    
    // X 轴旋转
    const y1 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
    const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
    
    return { x: x1, y: y1, z: z2 };
  }

  // 透视投影
  function project(x, y, z, width, height) {
    const fov = 400;
    const scale = fov / (fov + z);
    return {
      x: x * scale + width / 2,
      y: y * scale + height / 2,
      scale
    };
  }

  // 获取链上点的位置
  function getStrandPoint(angle, y, isLeft) {
    const offset = isLeft ? 0 : Math.PI;
    const x = Math.cos(angle + offset) * config.radius;
    const z = Math.sin(angle + offset) * config.radius;
    return { x, y, z };
  }

  // 动画循环
  function animate() {
    if (!isPaused) {
      rotationY += 0.01;
    }
    render();
    animationId = requestAnimationFrame(animate);
  }

  // 渲染 DNA
  function render() {
    if (!ctx || !canvas) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    // 收集所有需要绘制的元素（用于深度排序）
    const elements = [];
    
    // 计算每个碱基对的 3D 位置并收集元素
    bases.forEach((base, i) => {
      // 左链点
      const leftPoint3D = getStrandPoint(base.angle, base.y, true);
      const leftRotated = rotatePoint(leftPoint3D.x, leftPoint3D.y, leftPoint3D.z, rotationY, rotationX);
      const leftProjected = project(leftRotated.x, leftRotated.y, leftRotated.z, width, height);
      
      // 右链点
      const rightPoint3D = getStrandPoint(base.angle, base.y, false);
      const rightRotated = rotatePoint(rightPoint3D.x, rightPoint3D.y, rightPoint3D.z, rotationY, rotationX);
      const rightProjected = project(rightRotated.x, rightRotated.y, rightRotated.z, width, height);
      
      // 计算平均 Z 值用于深度排序
      const avgZ = (leftRotated.z + rightRotated.z) / 2;
      
      // 存储投影信息
      base._projected = {
        left: leftProjected,
        right: rightProjected,
        avgZ
      };
      
      // 碱基对连接
      elements.push({
        type: 'basePair',
        base,
        z: avgZ,
        leftProjected,
        rightProjected
      });
    });
    
    // 按 Z 值从后到前排序
    elements.sort((a, b) => b.z - a.z);
    
    // 绘制元素
    elements.forEach(elem => {
      if (elem.type === 'basePair') {
        drawBasePair(elem);
      }
    });
    
    // 绘制螺旋链（使用连续线条）
    drawStrands(width, height);
    
    // 绘制选中的碱基对名称
    if (selectedBase !== null) {
      drawSelectedBaseName(width, height);
    }
  }

  // 绘制碱基对
  function drawBasePair(elem) {
    const { base, leftProjected, rightProjected } = elem;
    const isSelected = selectedBase === base.id;
    
    // 绘制碱基对连接线
    ctx.beginPath();
    ctx.strokeStyle = isSelected ? '#FFD700' : base.color;
    ctx.lineWidth = isSelected ? config.baseWidth + 2 : config.baseWidth;
    ctx.moveTo(leftProjected.x, leftProjected.y);
    ctx.lineTo(rightProjected.x, rightProjected.y);
    ctx.stroke();
    
    // 绘制碱基圆圈
    const baseRadius = isSelected ? 12 : 8;
    
    // 左碱基
    ctx.beginPath();
    ctx.fillStyle = isSelected ? '#FFD700' : base.color;
    ctx.arc(leftProjected.x, leftProjected.y, baseRadius * leftProjected.scale, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.font = `${Math.max(10, 14 * leftProjected.scale)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(base.leftBase, leftProjected.x, leftProjected.y);
    
    // 右碱基
    ctx.beginPath();
    ctx.fillStyle = isSelected ? '#FFD700' : base.color;
    ctx.arc(rightProjected.x, rightProjected.y, baseRadius * rightProjected.scale, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.font = `${Math.max(10, 14 * rightProjected.scale)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(base.rightBase, rightProjected.x, rightProjected.y);
  }

  // 绘制螺旋链
  function drawStrands(width, height) {
    // 绘制左链
    drawSingleStrand(width, height, true);
    // 绘制右链
    drawSingleStrand(width, height, false);
  }

  // 绘制单条链
  function drawSingleStrand(width, height, isLeft) {
    const sortedBases = [...bases].sort((a, b) => {
      const aRotated = rotatePoint(
        getStrandPoint(a.angle, a.y, isLeft).x,
        getStrandPoint(a.angle, a.y, isLeft).y,
        getStrandPoint(a.angle, a.y, isLeft).z,
        rotationY,
        rotationX
      );
      const bRotated = rotatePoint(
        getStrandPoint(b.angle, b.y, isLeft).x,
        getStrandPoint(b.angle, b.y, isLeft).y,
        getStrandPoint(b.angle, b.y, isLeft).z,
        rotationY,
        rotationX
      );
      return bRotated.z - aRotated.z;
    });

    // 分组绘制（按 Z 轴相近的）
    let currentGroup = [];
    let currentGroupZ = null;
    
    sortedBases.forEach((base, i) => {
      const point3D = getStrandPoint(base.angle, base.y, isLeft);
      const rotated = rotatePoint(point3D.x, point3D.y, point3D.z, rotationY, rotationX);
      
      if (currentGroupZ === null || Math.abs(rotated.z - currentGroupZ) < 50) {
        currentGroup.push({ base, rotated });
        if (currentGroupZ === null) currentGroupZ = rotated.z;
      } else {
        drawStrandSegment(currentGroup, width, height, isLeft);
        currentGroup = [{ base, rotated }];
        currentGroupZ = rotated.z;
      }
    });
    
    if (currentGroup.length > 0) {
      drawStrandSegment(currentGroup, width, height, isLeft);
    }
  }

  // 绘制链的一段
  function drawStrandSegment(group, width, height, isLeft) {
    if (group.length < 2) return;
    
    const sortedByY = [...group].sort((a, b) => a.base.y - b.base.y);
    
    ctx.beginPath();
    ctx.strokeStyle = isLeft ? '#667eea' : '#764ba2';
    ctx.lineWidth = config.strandWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    const firstPoint = sortedByY[0];
    const firstProjected = project(firstPoint.rotated.x, firstPoint.rotated.y, firstPoint.rotated.z, width, height);
    ctx.moveTo(firstProjected.x, firstProjected.y);
    
    for (let i = 1; i < sortedByY.length; i++) {
      const point = sortedByY[i];
      const projected = project(point.rotated.x, point.rotated.y, point.rotated.z, width, height);
      ctx.lineTo(projected.x, projected.y);
    }
    
    ctx.stroke();
  }

  // 绘制选中的碱基对名称
  function drawSelectedBaseName(width, height) {
    const base = bases.find(b => b.id === selectedBase);
    if (!base || !base._projected) return;
    
    const { left, right } = base._projected;
    const midX = (left.x + right.x) / 2;
    const midY = (left.y + right.y) / 2;
    
    // 绘制背景
    const text = base.label;
    ctx.font = 'bold 18px Arial';
    const textWidth = ctx.measureText(text).width;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(
      midX - textWidth / 2 - 10,
      midY - 50,
      textWidth + 20,
      30
    );
    
    // 绘制箭头
    ctx.beginPath();
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.moveTo(midX, midY - 20);
    ctx.lineTo(midX, midY - 35);
    ctx.stroke();
    
    // 绘制文字
    ctx.fillStyle = '#FFD700';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, midX, midY - 35);
  }

  // 鼠标事件处理
  function handleMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // 检查是否点击了碱基对
    let clickedBase = null;
    
    bases.forEach(base => {
      if (!base._projected) return;
      
      const { left, right } = base._projected;
      const distLeft = Math.sqrt(
        Math.pow(mouseX - left.x, 2) + 
        Math.pow(mouseY - left.y, 2)
      );
      const distRight = Math.sqrt(
        Math.pow(mouseX - right.x, 2) + 
        Math.pow(mouseY - right.y, 2)
      );
      
      // 检查是否点击了碱基圆圈或连接线
      const clickRadius = 20;
      if (distLeft < clickRadius * left.scale || distRight < clickRadius * right.scale) {
        clickedBase = base.id;
      }
      
      // 检查是否点击了连接线
      if (clickedBase === null) {
        const lineDist = pointToLineDistance(
          mouseX, mouseY,
          left.x, left.y,
          right.x, right.y
        );
        if (lineDist < 10) {
          clickedBase = base.id;
        }
      }
    });
    
    if (clickedBase !== null) {
      selectedBase = selectedBase === clickedBase ? null : clickedBase;
      render();
    } else {
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    }
  }

  // 点到线段的距离
  function pointToLineDistance(px, py, x1, y1, x2, y2) {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    
    if (lenSq !== 0) param = dot / lenSq;
    
    let xx, yy;
    
    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }
    
    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function handleMouseMove(e) {
    if (!isDragging) return;
    
    const deltaX = e.clientX - lastMouseX;
    const deltaY = e.clientY - lastMouseY;
    
    rotationY += deltaX * 0.01;
    rotationX += deltaY * 0.01;
    
    // 限制 X 轴旋转角度
    rotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotationX));
    
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    render();
  }

  function handleMouseUp() {
    isDragging = false;
  }

  function togglePause() {
    isPaused = !isPaused;
  }

  onMount(() => {
    canvas = document.getElementById('dnaCanvas');
    ctx = canvas.getContext('2d');
    
    // 设置画布大小
    const resizeCanvas = () => {
      canvas.width = Math.min(800, window.innerWidth - 40);
      canvas.height = Math.min(600, window.innerHeight - 150);
      render();
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 开始动画
    animate();
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  });

  onDestroy(() => {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
  });
</script>

<div class="container">
  <h1 class="title">DNA 双螺旋可视化</h1>
  
  <div class="canvas-container">
    <canvas
      id="dnaCanvas"
      on:mousedown={handleMouseDown}
      on:mousemove={handleMouseMove}
      on:mouseup={handleMouseUp}
      on:mouseleave={handleMouseUp}
    ></canvas>
  </div>
  
  <div class="controls">
    <button 
      class="control-btn {isPaused ? 'play' : 'pause'}"
      on:click={togglePause}
    >
      {isPaused ? '▶ 播放' : '⏸ 暂停'}
    </button>
  </div>
  
  <div class="legend">
    <div class="legend-item">
      <span class="legend-color" style="background: #FF6B6B"></span>
      <span>A-T 碱基对</span>
    </div>
    <div class="legend-item">
      <span class="legend-color" style="background: #4ECDC4"></span>
      <span>C-G 碱基对</span>
    </div>
    <div class="legend-item">
      <span class="legend-color" style="background: #667eea"></span>
      <span>脱氧核糖磷酸链 1</span>
    </div>
    <div class="legend-item">
      <span class="legend-color" style="background: #764ba2"></span>
      <span>脱氧核糖磷酸链 2</span>
    </div>
  </div>
  
  <div class="instructions">
    <p>🖱️ 拖拽旋转 | 点击碱基对查看 | 按钮控制播放/暂停</p>
  </div>
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100vh;
    padding: 20px;
  }

  .title {
    color: #fff;
    font-size: 2rem;
    margin-bottom: 20px;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  }

  .canvas-container {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(10px);
  }

  canvas {
    display: block;
    cursor: grab;
    border-radius: 8px;
  }

  canvas:active {
    cursor: grabbing;
  }

  .controls {
    margin-top: 20px;
    display: flex;
    gap: 10px;
  }

  .control-btn {
    padding: 12px 24px;
    font-size: 1rem;
    font-weight: 600;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  }

  .control-btn.pause {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  .control-btn.play {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: white;
  }

  .control-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }

  .control-btn:active {
    transform: translateY(0);
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 20px;
    margin-top: 20px;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.9rem;
  }

  .legend-color {
    width: 16px;
    height: 16px;
    border-radius: 50%;
  }

  .instructions {
    margin-top: 15px;
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.85rem;
    text-align: center;
  }

  .instructions p {
    margin: 0;
  }
</style>
