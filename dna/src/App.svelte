<script>
  import { onMount, onDestroy } from 'svelte'

  let canvas
  let ctx
  let animationId
  let rotationY = 0
  let rotationX = 0
  let isPaused = false
  let isDragging = false
  let lastMouseX = 0
  let lastMouseY = 0
  let selectedBasePair = null

  const basePairs = []
  const totalBasePairs = 40
  const helixRadius = 100
  const basePairSpacing = 12
  const turnsPerBasePair = (2 * Math.PI) / 12
  
  const backboneSamplesPerRung = 8

  const colors = {
    AT: '#ff6b6b',
    CG: '#4ecdc4',
    backboneLeft: '#e74c3c',
    backboneRight: '#3498db'
  }

  onMount(() => {
    ctx = canvas.getContext('2d')
    initBasePairs()
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    animate()
  })

  onDestroy(() => {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', resizeCanvas)
  })

  function initBasePairs() {
    basePairs.length = 0
    for (let i = 0; i < totalBasePairs; i++) {
      const type = Math.random() > 0.5 ? 'AT' : 'CG'
      basePairs.push({
        id: i,
        type,
        index: i
      })
    }
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }

  function get3DPositionAt(index, chain) {
    const angle = index * turnsPerBasePair / backboneSamplesPerRung
    const y = (index / backboneSamplesPerRung - totalBasePairs / 2) * basePairSpacing
    
    const chainAngle = chain === 0 ? angle : angle + Math.PI
    
    const x = helixRadius * Math.cos(chainAngle)
    const z = helixRadius * Math.sin(chainAngle)
    
    return { x, y, z }
  }

  function get3DPosition(basePairIndex, chain) {
    return get3DPositionAt(basePairIndex * backboneSamplesPerRung, chain)
  }

  function applyRotation(point, rotX, rotY) {
    let { x, y, z } = point
    
    let cosY = Math.cos(rotY)
    let sinY = Math.sin(rotY)
    let tempX = x * cosY - z * sinY
    let tempZ = x * sinY + z * cosY
    x = tempX
    z = tempZ
    
    let cosX = Math.cos(rotX)
    let sinX = Math.sin(rotX)
    let tempY = y * cosX - z * sinX
    z = y * sinX + z * cosX
    y = tempY
    
    return { x, y, z }
  }

  function project(point, centerX, centerY) {
    const fov = 600
    const scale = fov / (fov + point.z)
    return {
      x: centerX + point.x * scale,
      y: centerY - point.y * scale,
      scale,
      z: point.z
    }
  }

  function draw() {
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    
    const totalSamples = (totalBasePairs - 1) * backboneSamplesPerRung + 1
    const backbonePoints = [[], []]
    
    for (let chain = 0; chain < 2; chain++) {
      for (let i = 0; i < totalSamples; i++) {
        const pos = get3DPositionAt(i, chain)
        const rotPos = applyRotation(pos, rotationX, rotationY)
        const proj = project(rotPos, centerX, centerY)
        backbonePoints[chain].push({
          ...proj,
          sampleIndex: i,
          basePairIndex: Math.floor(i / backboneSamplesPerRung)
        })
      }
    }
    
    const rungElements = []
    
    for (const bp of basePairs) {
      const sampleIndex = bp.index * backboneSamplesPerRung
      const leftPoint = backbonePoints[0][sampleIndex]
      const rightPoint = backbonePoints[1][sampleIndex]
      
      rungElements.push({
        x1: leftPoint.x,
        y1: leftPoint.y,
        z1: leftPoint.z,
        x2: rightPoint.x,
        y2: rightPoint.y,
        z2: rightPoint.z,
        basePair: bp,
        color: colors[bp.type],
        avgZ: (leftPoint.z + rightPoint.z) / 2,
        avgScale: (leftPoint.scale + rightPoint.scale) / 2
      })
    }
    
    rungElements.sort((a, b) => a.avgZ - b.avgZ)
    
    for (let chain = 0; chain < 2; chain++) {
      const points = backbonePoints[chain]
      const segments = []
      
      for (let i = 0; i < points.length - 1; i++) {
        segments.push({
          start: points[i],
          end: points[i + 1],
          avgZ: (points[i].z + points[i + 1].z) / 2
        })
      }
      
      segments.sort((a, b) => a.avgZ - b.avgZ)
      
      for (const segment of segments) {
        if (segment.avgZ < 0) {
          drawBackboneSegment(segment, chain)
        }
      }
    }
    
    for (const elem of rungElements) {
      if (elem.avgZ < 0) {
        drawRung(elem)
      }
    }
    
    for (const elem of rungElements) {
      if (elem.avgZ >= 0) {
        drawRung(elem)
      }
    }
    
    for (let chain = 0; chain < 2; chain++) {
      const points = backbonePoints[chain]
      const segments = []
      
      for (let i = 0; i < points.length - 1; i++) {
        segments.push({
          start: points[i],
          end: points[i + 1],
          avgZ: (points[i].z + points[i + 1].z) / 2
        })
      }
      
      segments.sort((a, b) => a.avgZ - b.avgZ)
      
      for (const segment of segments) {
        if (segment.avgZ >= 0) {
          drawBackboneSegment(segment, chain)
        }
      }
    }
    
    for (let chain = 0; chain < 2; chain++) {
      for (const bp of basePairs) {
        const sampleIndex = bp.index * backboneSamplesPerRung
        const point = backbonePoints[chain][sampleIndex]
        const isSelected = selectedBasePair && selectedBasePair.id === bp.id
        
        ctx.beginPath()
        ctx.arc(point.x, point.y, 5 * point.scale, 0, Math.PI * 2)
        ctx.fillStyle = isSelected ? '#ffffff' : (chain === 0 ? colors.backboneLeft : colors.backboneRight)
        ctx.fill()
        
        ctx.strokeStyle = isSelected ? (chain === 0 ? colors.backboneLeft : colors.backboneRight) : 'rgba(0,0,0,0.3)'
        ctx.lineWidth = 1.5 * point.scale
        ctx.stroke()
      }
    }
    
    if (selectedBasePair) {
      const sampleIndex = selectedBasePair.index * backboneSamplesPerRung
      const leftPoint = backbonePoints[0][sampleIndex]
      const rightPoint = backbonePoints[1][sampleIndex]
      
      const midX = (leftPoint.x + rightPoint.x) / 2
      const midY = Math.min(leftPoint.y, rightPoint.y) - 35
      
      const base1 = selectedBasePair.type === 'AT' ? 'A' : 'C'
      const base2 = selectedBasePair.type === 'AT' ? 'T' : 'G'
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'
      const boxWidth = 130
      const boxHeight = 45
      ctx.fillRect(midX - boxWidth / 2, midY - boxHeight / 2, boxWidth, boxHeight)
      
      ctx.strokeStyle = colors[selectedBasePair.type]
      ctx.lineWidth = 2
      ctx.strokeRect(midX - boxWidth / 2, midY - boxHeight / 2, boxWidth, boxHeight)
      
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 16px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(`${base1} - ${base2}`, midX, midY - 6)
      
      ctx.font = '11px Arial'
      ctx.fillStyle = '#aaaaaa'
      ctx.fillText(`碱基对 #${selectedBasePair.index + 1}`, midX, midY + 12)
    }
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
    ctx.font = '13px Arial'
    ctx.textAlign = 'left'
    ctx.fillText('拖拽: 旋转视角 | 空格: 暂停/继续 | 点击碱基对: 查看详情', 20, canvas.height - 20)
    
    if (isPaused) {
      ctx.fillStyle = 'rgba(255, 200, 0, 0.9)'
      ctx.font = 'bold 22px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('已暂停', centerX, 45)
    }
    
    const legendX = 20
    const legendY = 20
    const legendSpacing = 25
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.font = 'bold 12px Arial'
    ctx.textAlign = 'left'
    ctx.fillText('图例:', legendX, legendY)
    
    ctx.beginPath()
    ctx.moveTo(legendX, legendY + 15)
    ctx.lineTo(legendX + 25, legendY + 15)
    ctx.strokeStyle = colors.AT
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.font = '11px Arial'
    ctx.fillText('A-T 碱基对', legendX + 30, legendY + 18)
    
    ctx.beginPath()
    ctx.moveTo(legendX, legendY + 15 + legendSpacing)
    ctx.lineTo(legendX + 25, legendY + 15 + legendSpacing)
    ctx.strokeStyle = colors.CG
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillText('C-G 碱基对', legendX + 30, legendY + 18 + legendSpacing)
  }

  function drawBackboneSegment(segment, chain) {
    const { start, end } = segment
    const midScale = (start.scale + end.scale) / 2
    
    ctx.beginPath()
    ctx.moveTo(start.x, start.y)
    ctx.lineTo(end.x, end.y)
    ctx.strokeStyle = chain === 0 ? colors.backboneLeft : colors.backboneRight
    ctx.lineWidth = 6 * midScale
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  function drawRung(elem) {
    const isSelected = selectedBasePair && selectedBasePair.id === elem.basePair.id
    
    ctx.beginPath()
    ctx.moveTo(elem.x1, elem.y1)
    ctx.lineTo(elem.x2, elem.y2)
    ctx.strokeStyle = isSelected ? '#ffffff' : elem.color
    ctx.lineWidth = isSelected ? 7 * elem.avgScale : 4 * elem.avgScale
    ctx.lineCap = 'round'
    ctx.stroke()
    
    if (isSelected) {
      ctx.beginPath()
      ctx.moveTo(elem.x1, elem.y1)
      ctx.lineTo(elem.x2, elem.y2)
      ctx.strokeStyle = elem.color
      ctx.lineWidth = 3 * elem.avgScale
      ctx.stroke()
    }
    
    if (elem.avgScale > 0.55) {
      const midX = (elem.x1 + elem.x2) / 2
      const midY = (elem.y1 + elem.y2) / 2
      const label = elem.basePair.type === 'AT' ? 'A-T' : 'C-G'
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      const labelWidth = ctx.measureText(label).width + 8
      ctx.fillRect(midX - labelWidth / 2, midY - 9, labelWidth, 18)
      
      ctx.fillStyle = isSelected ? '#000' : elem.color
      ctx.font = `bold ${Math.max(9, 12 * elem.avgScale)}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, midX, midY)
    }
  }

  function animate() {
    if (!isPaused) {
      rotationY += 0.006
    }
    draw()
    animationId = requestAnimationFrame(animate)
  }

  function handleMouseDown(e) {
    isDragging = true
    lastMouseX = e.clientX
    lastMouseY = e.clientY
    
    const rect = canvas.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top
    
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    
    let clickedBasePair = null
    let closestDist = Infinity
    
    for (const bp of basePairs) {
      const pos1 = get3DPosition(bp.index, 0)
      const pos2 = get3DPosition(bp.index, 1)
      
      const rotPos1 = applyRotation(pos1, rotationX, rotationY)
      const rotPos2 = applyRotation(pos2, rotationX, rotationY)
      
      const proj1 = project(rotPos1, centerX, centerY)
      const proj2 = project(rotPos2, centerX, centerY)
      
      const dist = pointToLineDistance(clickX, clickY, proj1.x, proj1.y, proj2.x, proj2.y)
      const clickThreshold = 25 * Math.max(proj1.scale, proj2.scale)
      
      if (dist < clickThreshold) {
        const avgZ = (proj1.z + proj2.z) / 2
        if (!clickedBasePair || avgZ > clickedBasePair.z) {
          clickedBasePair = { ...bp, z: avgZ }
          closestDist = dist
        }
      }
    }
    
    if (clickedBasePair) {
      if (selectedBasePair && selectedBasePair.id === clickedBasePair.id) {
        selectedBasePair = null
      } else {
        selectedBasePair = clickedBasePair
      }
    } else {
      selectedBasePair = null
    }
  }

  function pointToLineDistance(px, py, x1, y1, x2, y2) {
    const A = px - x1
    const B = py - y1
    const C = x2 - x1
    const D = y2 - y1
    
    const dot = A * C + B * D
    const lenSq = C * C + D * D
    let param = -1
    
    if (lenSq !== 0) param = dot / lenSq
    
    let xx, yy
    
    if (param < 0) {
      xx = x1
      yy = y1
    } else if (param > 1) {
      xx = x2
      yy = y2
    } else {
      xx = x1 + param * C
      yy = y1 + param * D
    }
    
    const dx = px - xx
    const dy = py - yy
    return Math.sqrt(dx * dx + dy * dy)
  }

  function handleMouseMove(e) {
    if (isDragging) {
      const deltaX = e.clientX - lastMouseX
      const deltaY = e.clientY - lastMouseY
      
      rotationY += deltaX * 0.01
      rotationX += deltaY * 0.01
      
      rotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, rotationX))
      
      lastMouseX = e.clientX
      lastMouseY = e.clientY
    }
  }

  function handleMouseUp() {
    isDragging = false
  }

  function handleKeyDown(e) {
    if (e.code === 'Space') {
      e.preventDefault()
      isPaused = !isPaused
    }
    if (e.code === 'Escape') {
      selectedBasePair = null
    }
  }
</script>

<svelte:window on:keydown={handleKeyDown} />

<canvas
  bind:this={canvas}
  on:mousedown={handleMouseDown}
  on:mousemove={handleMouseMove}
  on:mouseup={handleMouseUp}
  on:mouseleave={handleMouseUp}
  style="cursor: grab;"
/>

<style>
  canvas {
    display: block;
    width: 100vw;
    height: 100vh;
  }
</style>
