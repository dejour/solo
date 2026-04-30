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
  const totalBasePairs = 30
  const helixRadius = 80
  const basePairSpacing = 15
  const turnsPerBasePair = (2 * Math.PI) / 10

  const colors = {
    AT: { a: '#ff6b6b', t: '#4ecdc4', bond: '#95e1d3' },
    CG: { c: '#ffe66d', g: '#a8e6cf', bond: '#f9f871' }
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

  function get3DPosition(basePairIndex, chain) {
    const angle = basePairIndex * turnsPerBasePair
    const y = (basePairIndex - totalBasePairs / 2) * basePairSpacing
    
    const chainAngle = chain === 0 ? angle : angle + Math.PI
    
    const x = helixRadius * Math.cos(chainAngle)
    const z = helixRadius * Math.sin(chainAngle)
    
    return { x, y, z }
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
    const fov = 500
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
    
    const elements = []
    
    for (const bp of basePairs) {
      const pos1 = get3DPosition(bp.index, 0)
      const pos2 = get3DPosition(bp.index, 1)
      
      const rotPos1 = applyRotation(pos1, rotationX, rotationY)
      const rotPos2 = applyRotation(pos2, rotationX, rotationY)
      
      const proj1 = project(rotPos1, centerX, centerY)
      const proj2 = project(rotPos2, centerX, centerY)
      
      const baseColor1 = bp.type === 'AT' ? colors.AT.a : colors.CG.c
      const baseColor2 = bp.type === 'AT' ? colors.AT.t : colors.CG.g
      
      elements.push({
        type: 'base',
        x: proj1.x,
        y: proj1.y,
        z: proj1.z,
        scale: proj1.scale,
        color: baseColor1,
        basePair: bp,
        chain: 0
      })
      
      elements.push({
        type: 'base',
        x: proj2.x,
        y: proj2.y,
        z: proj2.z,
        scale: proj2.scale,
        color: baseColor2,
        basePair: bp,
        chain: 1
      })
      
      elements.push({
        type: 'bond',
        x1: proj1.x,
        y1: proj1.y,
        x2: proj2.x,
        y2: proj2.y,
        z: (proj1.z + proj2.z) / 2,
        color: bp.type === 'AT' ? colors.AT.bond : colors.CG.bond,
        scale: (proj1.scale + proj2.scale) / 2,
        basePair: bp
      })
    }
    
    for (let chain = 0; chain < 2; chain++) {
      for (let i = 0; i < totalBasePairs - 1; i++) {
        const pos1 = get3DPosition(i, chain)
        const pos2 = get3DPosition(i + 1, chain)
        
        const rotPos1 = applyRotation(pos1, rotationX, rotationY)
        const rotPos2 = applyRotation(pos2, rotationX, rotationY)
        
        const proj1 = project(rotPos1, centerX, centerY)
        const proj2 = project(rotPos2, centerX, centerY)
        
        elements.push({
          type: 'backbone',
          x1: proj1.x,
          y1: proj1.y,
          x2: proj2.x,
          y2: proj2.y,
          z: (proj1.z + proj2.z) / 2,
          scale: (proj1.scale + proj2.scale) / 2
        })
      }
    }
    
    elements.sort((a, b) => a.z - b.z)
    
    for (const elem of elements) {
      if (elem.type === 'backbone') {
        ctx.beginPath()
        ctx.moveTo(elem.x1, elem.y1)
        ctx.lineTo(elem.x2, elem.y2)
        ctx.strokeStyle = '#2c3e50'
        ctx.lineWidth = 3 * elem.scale
        ctx.lineCap = 'round'
        ctx.stroke()
      } else if (elem.type === 'bond') {
        const isSelected = selectedBasePair && selectedBasePair.id === elem.basePair.id
        ctx.beginPath()
        ctx.moveTo(elem.x1, elem.y1)
        ctx.lineTo(elem.x2, elem.y2)
        ctx.strokeStyle = isSelected ? '#fff' : elem.color
        ctx.lineWidth = (isSelected ? 4 : 2) * elem.scale
        ctx.setLineDash([5, 5])
        ctx.stroke()
        ctx.setLineDash([])
      } else if (elem.type === 'base') {
        const isSelected = selectedBasePair && selectedBasePair.id === elem.basePair.id
        const baseRadius = 8 * elem.scale
        
        if (isSelected) {
          ctx.beginPath()
          ctx.arc(elem.x, elem.y, baseRadius * 1.5, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
          ctx.fill()
        }
        
        ctx.beginPath()
        ctx.arc(elem.x, elem.y, baseRadius, 0, Math.PI * 2)
        ctx.fillStyle = isSelected ? '#fff' : elem.color
        ctx.fill()
        
        if (elem.scale > 0.5) {
          const baseName = elem.basePair.type === 'AT' 
            ? (elem.chain === 0 ? 'A' : 'T')
            : (elem.chain === 0 ? 'C' : 'G')
          ctx.fillStyle = isSelected ? elem.color : '#000'
          ctx.font = `${Math.max(8, 12 * elem.scale)}px Arial`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(baseName, elem.x, elem.y)
        }
      }
    }
    
    if (selectedBasePair) {
      const pos1 = get3DPosition(selectedBasePair.index, 0)
      const pos2 = get3DPosition(selectedBasePair.index, 1)
      
      const rotPos1 = applyRotation(pos1, rotationX, rotationY)
      const rotPos2 = applyRotation(pos2, rotationX, rotationY)
      
      const proj1 = project(rotPos1, centerX, centerY)
      const proj2 = project(rotPos2, centerX, centerY)
      
      const midX = (proj1.x + proj2.x) / 2
      const midY = Math.min(proj1.y, proj2.y) - 40
      
      const base1 = selectedBasePair.type === 'AT' ? 'A' : 'C'
      const base2 = selectedBasePair.type === 'AT' ? 'T' : 'G'
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
      ctx.fillRect(midX - 70, midY - 25, 140, 50)
      
      ctx.strokeStyle = selectedBasePair.type === 'AT' ? colors.AT.bond : colors.CG.bond
      ctx.lineWidth = 2
      ctx.strokeRect(midX - 70, midY - 25, 140, 50)
      
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 16px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(`${base1} - ${base2}`, midX, midY)
      
      ctx.font = '12px Arial'
      ctx.fillStyle = '#aaa'
      ctx.fillText(`碱基对 #${selectedBasePair.index + 1}`, midX, midY + 18)
    }
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.font = '14px Arial'
    ctx.textAlign = 'left'
    ctx.fillText('拖拽: 旋转视角 | 空格: 暂停/继续 | 点击碱基对: 查看详情', 20, canvas.height - 20)
    
    if (isPaused) {
      ctx.fillStyle = 'rgba(255, 200, 0, 0.9)'
      ctx.font = 'bold 24px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('已暂停', centerX, 50)
    }
  }

  function animate() {
    if (!isPaused) {
      rotationY += 0.008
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
    
    for (const bp of basePairs) {
      const pos1 = get3DPosition(bp.index, 0)
      const pos2 = get3DPosition(bp.index, 1)
      
      const rotPos1 = applyRotation(pos1, rotationX, rotationY)
      const rotPos2 = applyRotation(pos2, rotationX, rotationY)
      
      const proj1 = project(rotPos1, centerX, centerY)
      const proj2 = project(rotPos2, centerX, centerY)
      
      const dist1 = Math.sqrt((clickX - proj1.x) ** 2 + (clickY - proj1.y) ** 2)
      const dist2 = Math.sqrt((clickX - proj2.x) ** 2 + (clickY - proj2.y) ** 2)
      
      const clickRadius = 15 * Math.max(proj1.scale, proj2.scale)
      
      if (dist1 < clickRadius || dist2 < clickRadius) {
        if (!clickedBasePair || proj1.z > clickedBasePair.z) {
          clickedBasePair = { ...bp, z: Math.max(proj1.z, proj2.z) }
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
