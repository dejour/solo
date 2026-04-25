<template>
  <div class="book-container" ref="containerRef">
    <!-- 书籍阴影 -->
    <div class="book-shadow"></div>
    
    <!-- 书籍主体 -->
    <div class="book" ref="bookRef" @mousedown="handleMouseDown">
      <!-- 左页（当前页的背面，下一页的正面） -->
      <div class="page left-page" :style="leftPageStyle">
        <div class="page-content">
          <div class="page-header">{{ leftPageHeader }}</div>
          <div class="page-text">{{ leftPageContent }}</div>
          <div class="page-footer">{{ currentPage > 0 ? currentPage - 1 : '' }}</div>
        </div>
      </div>

      <!-- 右页（当前页） -->
      <div class="page right-page" :style="rightPageStyle">
        <div class="page-content">
          <div class="page-header">{{ rightPageHeader }}</div>
          <div class="page-text">{{ rightPageContent }}</div>
          <div class="page-footer">{{ currentPage }}</div>
        </div>
      </div>

      <!-- 翻页动画层 -->
      <div 
        class="flipping-page"
        ref="flipRef"
        :style="flipPageStyle"
      >
        <!-- 翻页正面（当前页的背面） -->
        <div class="flip-front" :style="flipFrontStyle">
          <div class="page-content">
            <div class="page-header">{{ flipFrontHeader }}</div>
            <div class="page-text">{{ flipFrontContent }}</div>
            <div class="page-footer">{{ flipFrontPageNum }}</div>
          </div>
        </div>
        <!-- 翻页背面（下一页的正面） -->
        <div class="flip-back" :style="flipBackStyle">
          <div class="page-content">
            <div class="page-header">{{ flipBackHeader }}</div>
            <div class="page-text">{{ flipBackContent }}</div>
            <div class="page-footer">{{ flipBackPageNum }}</div>
          </div>
        </div>
        <!-- 翻页阴影 -->
        <div class="flip-shadow" :style="flipShadowStyle"></div>
        <!-- 书页边缘高光 -->
        <div class="page-edge" :style="pageEdgeStyle"></div>
      </div>

      <!-- 提示信息 -->
      <div class="page-indicator">
        第 {{ currentPage }} / {{ totalPages }} 页
      </div>
    </div>

    <!-- 翻页提示 -->
    <div class="flip-hint" v-show="!hasInteracted">
      <span class="hint-text">拖拽页面边缘翻页</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// 示例文本内容
const bookContent = [
  {
    title: '第一章 开始',
    text: `这是一个简约而优雅的电子书阅读器。它采用了真实的纸张翻页效果，让你仿佛在阅读一本真正的书籍。

阅读是一种享受，是一种与心灵对话的方式。在这个快节奏的时代，我们需要静下心来，好好阅读一本好书。

书页的翻动带有真实的物理感：当你拖拽页面时，纸张会自然弯曲，阴影随之变化，就像真实的书页一样。

你可以尝试从页面右侧边缘开始拖拽，体验真实的翻页感受。翻到一半松开，页面会回弹；翻过半页，就会完成翻页。`
  },
  {
    title: '第二章 阅读的艺术',
    text: `阅读不仅仅是获取信息，更是一种艺术。好的阅读器应该让读者沉浸在内容中，而不是被技术所干扰。

这个阅读器追求极简的设计理念：
- 简洁的界面设计
- 舒适的排版
- 真实的翻页体验
- 专注于内容本身

好的排版让阅读成为一种享受。文字的大小、行距、字间距都经过精心调整，确保长时间阅读也不会感到疲劳。

纸张的质感也很重要。我们模拟了真实纸张的翻页效果，包括弯曲、阴影和回弹，让你感受不到技术的存在，只感受到阅读的乐趣。`
  },
  {
    title: '第三章 沉浸体验',
    text: `沉浸感是优秀阅读器的核心。当你开始阅读时，应该忘记这是一个电子设备，而是沉浸在文字的世界里。

翻页的交互体验至关重要。我们模拟了微信读书式的真实翻页效果：
1. 从页面弯曲
2. 阴影动态变化
3. 边缘跟手
4. 翻到一半可回弹
5. 顺滑自然的动画

每一个细节都经过精心打磨，只为给你最好的阅读体验。

书籍是人类进步的阶梯。在这个数字化的时代，我们用技术还原阅读的本质，让每一次翻页都成为一次美好的体验。

继续探索，发现更多阅读的乐趣。`
  },
  {
    title: '第四章 技术与人文',
    text: `技术应该服务于人，而不是反过来。在设计这个阅读器时，我们始终牢记这一点。

翻页效果不是为了炫技，而是为了让读者更自然地过渡到下一页。真实的纸张翻页感让读者的大脑更容易接受内容的切换。

阴影的变化、纸张的弯曲、边缘的高光，这些细节共同构成了真实的阅读体验。

我们相信，好的产品是看不见的技术。当你使用这个阅读器时，你应该感受到的是阅读的乐趣，而不是技术的存在。

这就是我们追求的：简约而不简单。

感谢你的阅读，希望这个阅读器能给你带来美好的阅读体验。

- 完 -`
  }
]

// 响应式状态
const containerRef = ref(null)
const bookRef = ref(null)
const flipRef = ref(null)
const currentPage = ref(1)
const totalPages = ref(bookContent.length * 2)
const hasInteracted = ref(false)

// 翻页状态
const isDragging = ref(false)
const isFlipping = ref(false)
const flipDirection = ref('next') // 'next' 或 'prev'
const dragStartX = ref(0)
const dragStartY = ref(0)
const dragCurrentX = ref(0)
const dragCurrentY = ref(0)
const bookWidth = ref(400)
const bookHeight = ref(600)

// 计算属性
const pageContent = computed(() => {
  const pageIndex = Math.floor((currentPage.value - 1) / 2)
  return bookContent[pageIndex] || bookContent[0]
})

const leftPageHeader = computed(() => {
  if (currentPage.value <= 1) return ''
  const pageIndex = Math.floor((currentPage.value - 2) / 2)
  return bookContent[pageIndex]?.title || ''
})

const leftPageContent = computed(() => {
  if (currentPage.value <= 1) return ''
  const pageIndex = Math.floor((currentPage.value - 2) / 2)
  const isLeft = (currentPage.value - 1) % 2 === 0
  const content = bookContent[pageIndex]?.text || ''
  return isLeft ? splitContent(content)[0] : splitContent(content)[1]
})

const rightPageHeader = computed(() => {
  return pageContent.value.title
})

const rightPageContent = computed(() => {
  const isLeft = (currentPage.value - 1) % 2 === 0
  const content = pageContent.value.text
  return isLeft ? splitContent(content)[0] : splitContent(content)[1]
})

// 翻页相关的计算属性
const flipFrontHeader = computed(() => {
  if (flipDirection.value === 'next') {
    return rightPageHeader.value
  } else {
    return leftPageHeader.value
  }
})

const flipFrontContent = computed(() => {
  if (flipDirection.value === 'next') {
    return rightPageContent.value
  } else {
    return leftPageContent.value
  }
})

const flipFrontPageNum = computed(() => {
  if (flipDirection.value === 'next') {
    return currentPage.value
  } else {
    return currentPage.value - 1
  }
})

const flipBackHeader = computed(() => {
  if (flipDirection.value === 'next') {
    const pageIndex = Math.floor(currentPage.value / 2)
    return bookContent[pageIndex]?.title || ''
  } else {
    return pageContent.value.title
  }
})

const flipBackContent = computed(() => {
  if (flipDirection.value === 'next') {
    const pageIndex = Math.floor(currentPage.value / 2)
    const isLeft = currentPage.value % 2 === 0
    const content = bookContent[pageIndex]?.text || ''
    return isLeft ? splitContent(content)[0] : splitContent(content)[1]
  } else {
    const isLeft = (currentPage.value - 1) % 2 === 0
    const content = pageContent.value.text
    return isLeft ? splitContent(content)[0] : splitContent(content)[1]
  }
})

const flipBackPageNum = computed(() => {
  if (flipDirection.value === 'next') {
    return currentPage.value + 1
  } else {
    return currentPage.value
  }
})

// 辅助函数：分割内容为左右两页
function splitContent(text) {
  const lines = text.split('\n\n')
  const mid = Math.ceil(lines.length / 2)
  return [
    lines.slice(0, mid).join('\n\n'),
    lines.slice(mid).join('\n\n')
  ]
}

// 计算翻页进度 (0 到 1)
const flipProgress = computed(() => {
  if (!isDragging.value && !isFlipping.value) return 0
  
  const dragDistance = dragCurrentX.value - dragStartX.value
  const maxDistance = bookWidth.value * 0.6
  
  if (flipDirection.value === 'next') {
    return Math.max(0, Math.min(1, -dragDistance / maxDistance))
  } else {
    return Math.max(0, Math.min(1, dragDistance / maxDistance))
  }
})

// 样式计算
const leftPageStyle = computed(() => {
  return {
    transform: 'none'
  }
})

const rightPageStyle = computed(() => {
  return {
    transform: 'none'
  }
})

const flipPageStyle = computed(() => {
  if (!isDragging.value && !isFlipping.value) {
    return {
      display: 'none'
    }
  }
  
  const progress = flipProgress.value
  const angle = progress * 180
  
  let transform = ''
  let leftPosition = ''
  
  if (flipDirection.value === 'next') {
    // 向右翻页（下一页）- 从右侧页面开始翻
    leftPosition = '400px'
    transform = `perspective(1500px) rotateY(${-angle}deg)`
  } else {
    // 向左翻页（上一页）- 从左侧页面开始翻
    leftPosition = '0px'
    transform = `perspective(1500px) rotateY(${180 - angle}deg)`
  }
  
  return {
    display: 'block',
    left: leftPosition,
    transform: transform,
    transformOrigin: flipDirection.value === 'next' ? 'left center' : 'right center',
    zIndex: 100
  }
})

const flipFrontStyle = computed(() => {
  const progress = flipProgress.value
  
  // 计算弯曲程度
  const bendAmount = progress * 30
  
  return {
    transform: `perspective(1000px) rotateX(${bendAmount}deg)`,
    transformOrigin: 'center top',
    backfaceVisibility: 'hidden'
  }
})

const flipBackStyle = computed(() => {
  const progress = flipProgress.value
  
  // 背面的弯曲程度
  const bendAmount = (1 - progress) * 30
  
  return {
    transform: `rotateY(180deg) perspective(1000px) rotateX(${-bendAmount}deg)`,
    transformOrigin: 'center top',
    backfaceVisibility: 'hidden'
  }
})

const flipShadowStyle = computed(() => {
  const progress = flipProgress.value
  
  // 阴影强度随翻页进度变化
  const opacity = 0.1 + progress * 0.3
  const blur = 10 + progress * 20
  const spread = progress * 10
  
  return {
    boxShadow: `inset 0 0 ${blur}px ${spread}px rgba(0,0,0,${opacity})`,
    opacity: progress > 0.05 ? 1 : 0
  }
})

const pageEdgeStyle = computed(() => {
  const progress = flipProgress.value
  
  // 边缘高光
  const opacity = progress * 0.5
  
  return {
    opacity: opacity
  }
})

// 全局事件处理函数引用
let boundMouseMove = null
let boundMouseUp = null

// 事件处理
function handleMouseDown(e) {
  if (isFlipping.value) return
  
  const rect = bookRef.value?.getBoundingClientRect()
  if (!rect) return
  
  const mouseX = e.clientX - rect.left
  const mouseY = e.clientY - rect.top
  
  // 判断是翻页方向
  if (mouseX > bookWidth.value * 0.7) {
    // 从右侧开始翻（下一页）
    if (currentPage.value >= totalPages.value) return
    flipDirection.value = 'next'
  } else if (mouseX < bookWidth.value * 0.3) {
    // 从左侧开始翻（上一页）
    if (currentPage.value <= 1) return
    flipDirection.value = 'prev'
  } else {
    // 中间区域不触发翻页
    return
  }
  
  isDragging.value = true
  hasInteracted.value = true
  dragStartX.value = e.clientX
  dragStartY.value = e.clientY
  dragCurrentX.value = e.clientX
  dragCurrentY.value = e.clientY
  
  // 添加全局事件监听
  boundMouseMove = handleMouseMove
  boundMouseUp = handleMouseUp
  window.addEventListener('mousemove', boundMouseMove)
  window.addEventListener('mouseup', boundMouseUp)
  window.addEventListener('mouseleave', boundMouseUp)
}

function handleMouseMove(e) {
  if (!isDragging.value) return
  
  dragCurrentX.value = e.clientX
  dragCurrentY.value = e.clientY
}

function handleMouseUp() {
  // 移除全局事件监听
  if (boundMouseMove) {
    window.removeEventListener('mousemove', boundMouseMove)
    boundMouseMove = null
  }
  if (boundMouseUp) {
    window.removeEventListener('mouseup', boundMouseUp)
    window.removeEventListener('mouseleave', boundMouseUp)
    boundMouseUp = null
  }
  
  if (!isDragging.value) return
  
  isDragging.value = false
  
  const progress = flipProgress.value
  
  if (progress > 0.3) {
    // 完成翻页
    completeFlip()
  } else {
    // 回弹
    bounceBack()
  }
}

function completeFlip() {
  isFlipping.value = true
  
  // 动画完成翻页
  const startProgress = flipProgress.value
  const duration = 300 // ms
  const startTime = Date.now()
  
  function animate() {
    const elapsed = Date.now() - startTime
    const t = Math.min(1, elapsed / duration)
    
    // 缓动函数
    const easeOut = 1 - Math.pow(1 - t, 3)
    
    const currentProgress = startProgress + (1 - startProgress) * easeOut
    
    // 更新拖拽距离
    const dragDistance = (flipDirection.value === 'next' ? -1 : 1) * currentProgress * bookWidth.value * 0.6
    dragCurrentX.value = dragStartX.value + dragDistance
    
    if (t < 1) {
      requestAnimationFrame(animate)
    } else {
      finishFlip()
    }
  }
  
  requestAnimationFrame(animate)
}

function bounceBack() {
  isFlipping.value = true
  
  const startProgress = flipProgress.value
  const duration = 200 // ms
  const startTime = Date.now()
  
  function animate() {
    const elapsed = Date.now() - startTime
    const t = Math.min(1, elapsed / duration)
    
    // 弹性回弹
    const easeOut = 1 - Math.pow(1 - t, 2)
    
    const currentProgress = startProgress * (1 - easeOut)
    
    const dragDistance = (flipDirection.value === 'next' ? -1 : 1) * currentProgress * bookWidth.value * 0.6
    dragCurrentX.value = dragStartX.value + dragDistance
    
    if (t < 1) {
      requestAnimationFrame(animate)
    } else {
      resetFlip()
    }
  }
  
  requestAnimationFrame(animate)
}

function finishFlip() {
  if (flipDirection.value === 'next') {
    currentPage.value = Math.min(currentPage.value + 1, totalPages.value)
  } else {
    currentPage.value = Math.max(currentPage.value - 1, 1)
  }
  resetFlip()
}

function resetFlip() {
  isFlipping.value = false
  dragStartX.value = 0
  dragStartY.value = 0
  dragCurrentX.value = 0
  dragCurrentY.value = 0
}

// 键盘导航
function goToPage(page) {
  if (page >= 1 && page <= totalPages.value && !isFlipping.value) {
    currentPage.value = page
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value && !isFlipping.value) {
    // 模拟翻页动画
    flipDirection.value = 'next'
    isDragging.value = true
    hasInteracted.value = true
    
    // 设置初始位置
    dragStartX.value = 0
    dragStartY.value = 0
    dragCurrentX.value = -bookWidth.value * 0.6
    
    completeFlip()
  }
}

function prevPage() {
  if (currentPage.value > 1 && !isFlipping.value) {
    flipDirection.value = 'prev'
    isDragging.value = true
    hasInteracted.value = true
    
    dragStartX.value = 0
    dragStartY.value = 0
    dragCurrentX.value = bookWidth.value * 0.6
    
    completeFlip()
  }
}

// 键盘事件处理
function handleKeyDown(e) {
  if (e.key === 'ArrowRight' || e.key === ' ') {
    nextPage()
  } else if (e.key === 'ArrowLeft') {
    prevPage()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.book-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  position: relative;
  overflow: hidden;
}

.book-shadow {
  position: absolute;
  width: 850px;
  height: 620px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  filter: blur(30px);
  transform: translateY(20px);
}

.book {
  position: relative;
  width: 800px;
  height: 600px;
  display: flex;
  perspective: 2000px;
  transform-style: preserve-3d;
}

.page {
  position: relative;
  width: 400px;
  height: 600px;
  background: #faf8f5;
  box-shadow: 
    inset -5px 0 15px rgba(0, 0, 0, 0.05),
    inset 5px 0 15px rgba(0, 0, 0, 0.02);
  overflow: hidden;
  cursor: grab;
}

.page:active {
  cursor: grabbing;
}

.left-page {
  border-radius: 8px 0 0 8px;
  box-shadow: 
    inset -8px 0 20px rgba(0, 0, 0, 0.08),
    2px 0 10px rgba(0, 0, 0, 0.05);
}

.right-page {
  border-radius: 0 8px 8px 0;
  box-shadow: 
    inset 8px 0 20px rgba(0, 0, 0, 0.08),
    -2px 0 10px rgba(0, 0, 0, 0.05);
}

.page-content {
  padding: 40px 35px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.page-header {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 25px;
  text-align: center;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  letter-spacing: 2px;
}

.page-text {
  flex: 1;
  font-size: 16px;
  line-height: 1.8;
  color: #2c2c2c;
  text-align: justify;
  text-indent: 2em;
  letter-spacing: 0.5px;
  overflow: hidden;
}

.page-text p {
  margin-bottom: 15px;
}

.page-footer {
  font-size: 14px;
  color: #999;
  text-align: center;
  padding-top: 15px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  margin-top: auto;
}

/* 翻页动画层 */
.flipping-page {
  position: absolute;
  top: 0;
  width: 400px;
  height: 600px;
  transform-style: preserve-3d;
  will-change: transform;
  display: none;
  z-index: 100;
}

.flip-front,
.flip-back {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #faf8f5;
  backface-visibility: hidden;
  transform-style: preserve-3d;
  overflow: hidden;
}

.flip-front {
  border-radius: 0 8px 8px 0;
  box-shadow: 
    inset 8px 0 20px rgba(0, 0, 0, 0.08),
    5px 0 15px rgba(0, 0, 0, 0.1);
}

.flip-back {
  border-radius: 8px 0 0 8px;
  box-shadow: 
    inset -8px 0 20px rgba(0, 0, 0, 0.08),
    -5px 0 15px rgba(0, 0, 0, 0.1);
  transform: rotateY(180deg);
}

.flip-shadow {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10;
}

.page-edge {
  position: absolute;
  top: 0;
  right: 0;
  width: 3px;
  height: 100%;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0.8),
    rgba(255, 255, 255, 0)
  );
  pointer-events: none;
  z-index: 20;
}

/* 页码指示器 */
.page-indicator {
  position: absolute;
  bottom: -40px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 14px;
  color: #888;
}

/* 翻页提示 */
.flip-hint {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  animation: fadeInOut 3s ease-in-out infinite;
}

.hint-text {
  font-size: 14px;
  color: #999;
  background: rgba(255, 255, 255, 0.8);
  padding: 8px 20px;
  border-radius: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}

@keyframes fadeInOut {
  0%, 100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}

/* 书籍中间装订线效果 */
.book::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 10px;
  bottom: 10px;
  width: 2px;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.02),
    rgba(0, 0, 0, 0.1),
    rgba(0, 0, 0, 0.02)
  );
  transform: translateX(-50%);
  z-index: 50;
}

/* 书籍封面效果 */
.book::after {
  content: '';
  position: absolute;
  top: -5px;
  left: -5px;
  right: -5px;
  bottom: -5px;
  background: linear-gradient(135deg, #8b7355 0%, #6b5344 100%);
  border-radius: 12px;
  z-index: -1;
  box-shadow: 
    0 10px 40px rgba(0, 0, 0, 0.2),
    0 5px 20px rgba(0, 0, 0, 0.15);
}

/* 页面角落翻折提示 */
.page::after {
  content: '';
  position: absolute;
  bottom: 0;
  right: 0;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 0 0 30px 30px;
  border-color: transparent transparent #f0eee8 transparent;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.page:hover::after {
  opacity: 0.5;
}

.left-page::after {
  right: auto;
  left: 0;
  border-width: 0 30px 30px 0;
  border-color: transparent #f0eee8 transparent transparent;
}
</style>
