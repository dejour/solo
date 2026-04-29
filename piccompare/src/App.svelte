<script>
  import { onMount, tick } from 'svelte'
  import { flowLayout } from 'pretext-flow'

  let canvas
  let container
  let ctx

  let circleX = 300
  let circleY = 150
  let circleRadius = 60
  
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
  const fontSize = 18
  const margin = 12

  let layoutResult = null
  let canvasWidth = 800
  let canvasHeight = 600

  function updateLayout() {
    if (!ctx) return

    const padding = 40
    const availableWidth = canvasWidth - padding * 2
    const availableHeight = canvasHeight - padding * 2

    const relativeCircleX = circleX - padding
    const relativeCircleY = circleY - padding

    try {
      layoutResult = flowLayout({
        text,
        font,
        width: availableWidth,
        lineHeight,
        embeds: [
          {
            id: 'circle',
            shape: {
              type: 'circle',
              radius: circleRadius + margin
            },
            position: {
              type: 'absolute',
              x: relativeCircleX,
              y: relativeCircleY
            }
          }
        ]
      })
    } catch (e) {
      console.error('Layout error:', e)
    }

    draw()
  }

  function draw() {
    if (!ctx || !layoutResult) return

    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    const padding = 40

    ctx.font = font
    ctx.fillStyle = '#333333'
    ctx.textBaseline = 'top'

    for (const line of layoutResult.lines) {
      const lineY = line.y + padding
      if (line.text && line.text.trim()) {
        ctx.fillText(line.text, line.x + padding, lineY)
      }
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
    ctx.arc(circleX, circleY, circleRadius + 4, 0, Math.PI * 2)
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(201, 42, 42, 0.3)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#ffffff'
    ctx.font = '14px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('拖动我', circleX, circleY)
  }

  function onMouseDown(e) {
    const rect = canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const dx = mouseX - circleX
    const dy = mouseY - circleY
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance <= circleRadius) {
      isDragging = true
      dragOffsetX = dx
      dragOffsetY = dy
      canvas.style.cursor = 'grabbing'
    }
  }

  function onMouseMove(e) {
    if (!isDragging) {
      const rect = canvas.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      const dx = mouseX - circleX
      const dy = mouseY - circleY
      const distance = Math.sqrt(dx * dx + dy * dy)

      canvas.style.cursor = distance <= circleRadius ? 'grab' : 'default'
      return
    }

    const rect = canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    circleX = Math.max(circleRadius, Math.min(canvasWidth - circleRadius, mouseX - dragOffsetX))
    circleY = Math.max(circleRadius, Math.min(canvasHeight - circleRadius, mouseY - dragOffsetY))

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

  onMount(async () => {
    ctx = canvas.getContext('2d')

    function resizeCanvas() {
      const containerWidth = container.clientWidth
      canvasWidth = Math.min(800, containerWidth)
      canvasHeight = 800

      canvas.width = canvasWidth
      canvas.height = canvasHeight

      circleX = canvasWidth / 2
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
  <p class="instructions">拖动红色圆形在文本区域内移动，文字会自动避让圆形，沿着圆的外轮廓重新排布。</p>
  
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
  }

  .instructions {
    color: #666;
    margin-bottom: 1.5rem;
    font-style: italic;
    font-size: 0.95rem;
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
  }
</style>
