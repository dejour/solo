<script>
  import { onMount } from 'svelte'
  import { prepareWithSegments, layoutNextLineRange, materializeLineRange } from '@chenglou/pretext'

  let canvas
  let container
  let ctx

  let circleX = 350
  let circleY = 200
  let circleRadius = 70
  const circleMargin = 4

  let isDragging = false
  let dragOffsetX = 0
  let dragOffsetY = 0

  const text = `在一个遥远的王国里，住着一位名叫艾丽的年轻公主。她拥有一双如同蓝宝石般明亮的眼睛，以及一颗充满好奇心的心灵。

艾丽公主并不像其他公主那样喜欢宫廷里的繁文缛节。相反，她更喜欢独自一人骑着她心爱的白马"星光"，在森林里漫游，探索那些无人涉足的小径。

有一天，艾丽在森林深处发现了一扇被藤蔓覆盖的古老石门。她小心翼翼地拨开藤蔓，看到石门上刻着奇异的符文。好奇心驱使她推开了那扇门，门后是一条通往地下的石阶。

艾丽点燃火把，沿着石阶往下走去。石阶的尽头是一个巨大的地下洞穴，洞穴中央有一座水晶喷泉，喷泉的水柱在火把的照耀下闪烁着彩虹般的光芒。

正当艾丽被眼前的景象所吸引时，一个温柔的声音响起："欢迎来到我的家园，勇敢的旅行者。"艾丽转头望去，看到了一个长着透明翅膀的小精灵正坐在喷泉边缘，微笑地看着她。

"我是月光精灵露娜，"小精灵自我介绍道，"我已经在这里守护这座古老的水晶喷泉一千年了。很少有人类能够找到这里，你是怎么发现的？"

艾丽告诉了露娜她是如何在森林中偶然发现这扇石门的。露娜听后点了点头："看来这是命运的安排。这座喷泉拥有神奇的力量，它能够实现一个最真诚的愿望。"

艾丽听后非常兴奋，但她并没有立刻许愿。她想了想，然后说道："我希望我的王国永远和平，人民永远幸福快乐。"露娜微笑着点了点头："这是一个非常美好的愿望，你果然是一位善良的公主。"

从那以后，艾丽公主的王国真的变得更加和平美好。而艾丽也经常去拜访露娜，她们成为了最好的朋友。这个故事告诉我们，真诚和善良永远是最宝贵的品质。`

  const font = '18px Georgia, serif'
  const lineHeight = 32
  const padding = 40

  let canvasWidth = 800
  let canvasHeight = 900
  let preparedText = null

  function getCircleAvoidanceAtY(lineY, lineHeight) {
    const effectiveRadius = circleRadius + circleMargin
    const lineTop = lineY
    const lineBottom = lineY + lineHeight
    
    const circleTop = circleY - effectiveRadius
    const circleBottom = circleY + effectiveRadius
    
    if (lineBottom <= circleTop || lineTop >= circleBottom) {
      return null
    }
    
    const lineMid = (lineTop + lineBottom) / 2
    const dy = Math.abs(lineMid - circleY)
    
    if (dy >= effectiveRadius) {
      return null
    }
    
    const dx = Math.sqrt(effectiveRadius * effectiveRadius - dy * dy)
    
    const overlapRatio = (Math.min(lineBottom, circleBottom) - Math.max(lineTop, circleTop)) / lineHeight
    
    return {
      leftEdge: circleX - dx,
      rightEdge: circleX + dx,
      circleCenterX: circleX,
      effectiveRadius,
      overlapRatio
    }
  }

  function wouldTextOverlapCircleAtPoint(textX, textY, textWidth) {
    const effectiveRadius = circleRadius + circleMargin
    const lineMid = textY + lineHeight / 2
    
    const dy = Math.abs(lineMid - circleY)
    if (dy >= effectiveRadius) {
      return false
    }
    
    const dx = Math.sqrt(effectiveRadius * effectiveRadius - dy * dy)
    const circleLeft = circleX - dx
    const circleRight = circleX + dx
    
    const textEnd = textX + textWidth
    
    if (textEnd <= circleLeft || textX >= circleRight) {
      return false
    }
    
    return true
  }

  function measureTextWidthHelper(textStr) {
    if (!ctx) return 0
    ctx.font = font
    return ctx.measureText(textStr).width
  }

  function layoutTextAroundCircle() {
    if (!ctx || !preparedText) return []
    
    const lines = []
    const textLeft = padding
    const textRight = canvasWidth - padding
    const fullWidth = textRight - textLeft
    
    let cursor = { segmentIndex: 0, graphemeIndex: 0 }
    let currentY = padding
    
    while (true) {
      if (currentY > canvasHeight - padding) {
        break
      }
      
      const avoidance = getCircleAvoidanceAtY(currentY, lineHeight)
      
      if (avoidance === null) {
        const result = layoutNextLineRange(preparedText, cursor, fullWidth)
        if (result === null) break
        
        const line = materializeLineRange(preparedText, result)
        if (line.text.trim()) {
          lines.push({
            text: line.text,
            x: textLeft,
            y: currentY,
            width: line.width
          })
        }
        
        cursor = result.end
        currentY += lineHeight
      } else {
        const circleLeft = avoidance.leftEdge
        const circleRight = avoidance.rightEdge
        const overlapRatio = avoidance.overlapRatio
        
        const leftSpace = Math.max(0, circleLeft - textLeft)
        const rightSpace = Math.max(0, textRight - circleRight)
        
        const testResult = layoutNextLineRange(preparedText, cursor, fullWidth)
        if (testResult === null) break
        
        const testLine = materializeLineRange(preparedText, testResult)
        
        const lineMid = currentY + lineHeight / 2
        const effectiveRadius = circleRadius + circleMargin
        const dy = Math.abs(lineMid - circleY)
        const dx = dy < effectiveRadius 
          ? Math.sqrt(effectiveRadius * effectiveRadius - dy * dy)
          : 0
        
        const actualCircleLeft = circleX - dx
        const actualCircleRight = circleX + dx
        
        const willOverlap = wouldTextOverlapCircleAtPoint(textLeft, currentY, testLine.width)
        
        if (!willOverlap) {
          lines.push({
            text: testLine.text,
            x: textLeft,
            y: currentY,
            width: testLine.width
          })
          cursor = testResult.end
          currentY += lineHeight
          continue
        }
        
        let placed = false
        let newCursor = cursor
        
        if (leftSpace > 15) {
          const leftResult = layoutNextLineRange(preparedText, cursor, leftSpace)
          if (leftResult !== null) {
            const leftLine = materializeLineRange(preparedText, leftResult)
            if (leftLine.text.trim()) {
              const leftTextEnd = textLeft + leftLine.width
              if (leftTextEnd <= actualCircleLeft) {
                lines.push({
                  text: leftLine.text,
                  x: textLeft,
                  y: currentY,
                  width: leftLine.width
                })
                newCursor = leftResult.end
                placed = true
              }
            }
          }
        }
        
        if (rightSpace > 15) {
          const rightResult = layoutNextLineRange(preparedText, newCursor, rightSpace)
          if (rightResult !== null) {
            const rightLine = materializeLineRange(preparedText, rightResult)
            if (rightLine.text.trim()) {
              const rightTextStart = textRight - rightLine.width
              if (rightTextStart >= actualCircleRight) {
                lines.push({
                  text: rightLine.text,
                  x: rightTextStart,
                  y: currentY,
                  width: rightLine.width
                })
                newCursor = rightResult.end
                placed = true
              }
            }
          }
        }
        
        if (placed) {
          cursor = newCursor
          currentY += lineHeight
        } else {
          if (overlapRatio > 0.5) {
            if (actualCircleRight < textLeft + fullWidth / 3) {
              const narrowWidth = textRight - actualCircleRight
              if (narrowWidth > 20) {
                const narrowResult = layoutNextLineRange(preparedText, cursor, narrowWidth)
                if (narrowResult !== null) {
                  const narrow = materializeLineRange(preparedText, narrowResult)
                  if (narrow.text.trim()) {
                    lines.push({
                      text: narrow.text,
                      x: textRight - narrow.width,
                      y: currentY,
                      width: narrow.width
                    })
                    cursor = narrowResult.end
                    currentY += lineHeight
                    continue
                  }
                }
              }
            } else if (actualCircleLeft > textLeft + fullWidth * 2 / 3) {
              const narrowWidth = actualCircleLeft - textLeft
              if (narrowWidth > 20) {
                const narrowResult = layoutNextLineRange(preparedText, cursor, narrowWidth)
                if (narrowResult !== null) {
                  const narrow = materializeLineRange(preparedText, narrowResult)
                  if (narrow.text.trim()) {
                    lines.push({
                      text: narrow.text,
                      x: textLeft,
                      y: currentY,
                      width: narrow.width
                    })
                    cursor = narrowResult.end
                    currentY += lineHeight
                    continue
                  }
                }
              }
            }
            
            currentY += lineHeight
            continue
          } else {
            lines.push({
              text: testLine.text,
              x: textLeft,
              y: currentY,
              width: testLine.width
            })
            cursor = testResult.end
            currentY += lineHeight
          }
        }
      }
    }
    
    return lines
  }

  function updateLayout() {
    if (!ctx || !preparedText) return
    draw()
  }

  function draw() {
    if (!ctx || !preparedText) return

    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    ctx.font = font
    ctx.fillStyle = '#333333'
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'

    const lines = layoutTextAroundCircle()
    
    for (const line of lines) {
      ctx.fillText(line.text, line.x, line.y)
    }

    const gradient = ctx.createRadialGradient(
      circleX, circleY, circleRadius * 0.5,
      circleX, circleY, circleRadius
    )
    gradient.addColorStop(0, '#ff6b6b')
    gradient.addColorStop(1, '#ee5a6f')

    ctx.beginPath()
    ctx.arc(circleX, circleY, circleRadius, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.strokeStyle = '#c92a2a'
    ctx.lineWidth = 3
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(circleX, circleY, circleRadius + circleMargin, 0, Math.PI * 2)
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = 'rgba(201, 42, 42, 0.25)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#ffffff'
    ctx.font = '14px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('拖动我', circleX, circleY)
    
    ctx.textAlign = 'left'
  }

  function onMouseDown(e) {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvasWidth / rect.width
    const scaleY = canvasHeight / rect.height
    const mouseX = (e.clientX - rect.left) * scaleX
    const mouseY = (e.clientY - rect.top) * scaleY

    const dx = mouseX - circleX
    const dy = mouseY - circleY
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance <= circleRadius + circleMargin) {
      isDragging = true
      dragOffsetX = dx
      dragOffsetY = dy
      canvas.style.cursor = 'grabbing'
    }
  }

  function onMouseMove(e) {
    if (!isDragging) {
      const rect = canvas.getBoundingClientRect()
      const scaleX = canvasWidth / rect.width
      const scaleY = canvasHeight / rect.height
      const mouseX = (e.clientX - rect.left) * scaleX
      const mouseY = (e.clientY - rect.top) * scaleY

      const dx = mouseX - circleX
      const dy = mouseY - circleY
      const distance = Math.sqrt(dx * dx + dy * dy)

      canvas.style.cursor = distance <= circleRadius + circleMargin ? 'grab' : 'default'
      return
    }

    const rect = canvas.getBoundingClientRect()
    const scaleX = canvasWidth / rect.width
    const scaleY = canvasHeight / rect.height
    const mouseX = (e.clientX - rect.left) * scaleX
    const mouseY = (e.clientY - rect.top) * scaleY

    const minX = padding + circleRadius + circleMargin
    const maxX = canvasWidth - padding - circleRadius - circleMargin
    const minY = padding + circleRadius + circleMargin
    const maxY = canvasHeight - padding - circleRadius - circleMargin

    circleX = Math.max(minX, Math.min(maxX, mouseX - dragOffsetX))
    circleY = Math.max(minY, Math.min(maxY, mouseY - dragOffsetY))

    updateLayout()
  }

  function onMouseUp() {
    isDragging = false
    canvas.style.cursor = 'default'
  }

  function onMouseLeave() {
    isDragging = false
    canvas.style.cursor = 'default'
  }

  onMount(() => {
    ctx = canvas.getContext('2d')
    preparedText = prepareWithSegments(text, font, { whiteSpace: 'pre-wrap' })

    function resizeCanvas() {
      const containerWidth = container.clientWidth
      canvasWidth = Math.min(860, containerWidth)
      canvasHeight = 900

      canvas.width = canvasWidth
      canvas.height = canvasHeight

      circleX = Math.min(canvasWidth / 2 + 50, canvasWidth - padding - circleRadius - circleMargin)
      circleY = 180

      updateLayout()
    }

    resizeCanvas()

    window.addEventListener('resize', resizeCanvas)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
    }
  })
</script>

<div class="app">
  <h1>文字绕排圆形效果</h1>
  <p class="instructions">拖动红色圆形在文本区域内移动。当圆经过某行文字时，文字会自动分成左右两段，分别排在圆的两侧，并沿圆弧留出空白。</p>
  
  <div class="container" bind:this={container}>
    <canvas
      bind:this={canvas}
      on:mousedown={onMouseDown}
      on:mousemove={onMouseMove}
      on:mouseup={onMouseUp}
      on:mouseleave={onMouseLeave}
    />
  </div>
</div>

<style>
  .app {
    width: 100%;
  }

  h1 {
    color: #213547;
    margin-bottom: 0.5rem;
    font-size: 1.8rem;
  }

  .instructions {
    color: #666;
    margin-bottom: 1.5rem;
    font-style: italic;
    font-size: 0.95rem;
    line-height: 1.6;
  }

  .container {
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    padding: 0;
    overflow: hidden;
  }

  canvas {
    display: block;
    cursor: default;
    max-width: 100%;
    height: auto;
  }
</style>
