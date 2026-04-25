<template>
  <div class="book-container">
    <div class="book-shadow"></div>
    
    <div class="book" ref="bookRef" @mousedown="handleMouseDown">
      <div class="page left-page" :style="leftPageStyle">
        <div class="page-content">
          <div class="page-header">{{ leftPageHeader }}</div>
          <div class="page-text">{{ leftPageContent }}</div>
          <div class="page-footer">{{ leftPageNum }}</div>
        </div>
      </div>

      <div class="page right-page" :style="rightPageStyle">
        <div class="page-content">
          <div class="page-header">{{ rightPageHeader }}</div>
          <div class="page-text">{{ rightPageContent }}</div>
          <div class="page-footer">{{ rightPageNum }}</div>
        </div>
      </div>

      <div class="flipping-page" :style="flipPageStyle">
        <div class="paper-face paper-front" :style="paperFrontStyle">
          <div class="page-content">
            <div class="page-header">{{ flipFrontHeader }}</div>
            <div class="page-text">{{ flipFrontContent }}</div>
            <div class="page-footer">{{ flipFrontPageNum }}</div>
          </div>
        </div>
        
        <div class="paper-face paper-back" :style="paperBackStyle">
          <div class="page-content">
            <div class="page-header">{{ flipBackHeader }}</div>
            <div class="page-text">{{ flipBackContent }}</div>
            <div class="page-footer">{{ flipBackPageNum }}</div>
          </div>
        </div>
      </div>

      <div class="page-indicator">
        第 {{ currentPage }} / {{ totalPages }} 页
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const bookContent = [
  {
    title: '第一章 开始',
    text: '这是一个简约而优雅的电子书阅读器。它采用了真实的纸张翻页效果，让你仿佛在阅读一本真正的书籍。阅读是一种享受，是一种与心灵对话的方式。在这个快节奏的时代，我们需要静下心来，好好阅读一本好书。'
  },
  {
    title: '第二章 阅读的艺术',
    text: '阅读不仅仅是获取信息，更是一种艺术。好的阅读器应该让读者沉浸在内容中，而不是被技术所干扰。这个阅读器追求极简的设计理念：简洁的界面设计、舒适的排版、真实的翻页体验、专注于内容本身。'
  },
  {
    title: '第三章 沉浸体验',
    text: '沉浸感是优秀阅读器的核心。当你开始阅读时，应该忘记这是一个电子设备，而是沉浸在文字的世界里。翻页的交互体验至关重要。我们模拟了真实的翻页效果：页面自然弯曲、阴影动态变化、边缘跟手、翻到一半可回弹。'
  },
  {
    title: '第四章 技术与人文',
    text: '技术应该服务于人，而不是反过来。在设计这个阅读器时，我们始终牢记这一点。翻页效果不是为了炫技，而是为了让读者更自然地过渡到下一页。真实的纸张翻页感让读者的大脑更容易接受内容的切换。'
  }
]

const bookRef = ref(null)
const currentPage = ref(1)
const totalPages = ref(bookContent.length * 2)
const hasInteracted = ref(false)

const isDragging = ref(false)
const isFlipping = ref(false)
const flipDirection = ref('next')
const dragStartX = ref(0)
const dragCurrentX = ref(0)
const bookWidth = ref(400)

let boundMouseMove = null
let boundMouseUp = null

function getPageContent(pageNum) {
  if (pageNum < 1 || pageNum > totalPages.value) {
    return { title: '', text: '' }
  }
  const contentIndex = Math.floor((pageNum - 1) / 2)
  return bookContent[contentIndex] || { title: '', text: '' }
}

const leftPageNum = computed(() => {
  return currentPage.value > 1 ? currentPage.value - 1 : ''
})

const leftPageHeader = computed(() => {
  if (currentPage.value <= 1) return ''
  return getPageContent(currentPage.value - 1).title
})

const leftPageContent = computed(() => {
  if (currentPage.value <= 1) return ''
  return getPageContent(currentPage.value - 1).text
})

const rightPageNum = computed(() => {
  return currentPage.value
})

const rightPageHeader = computed(() => {
  return getPageContent(currentPage.value).title
})

const rightPageContent = computed(() => {
  return getPageContent(currentPage.value).text
})

const flipFrontHeader = computed(() => {
  if (flipDirection.value === 'next') {
    return getPageContent(currentPage.value).title
  } else {
    return getPageContent(currentPage.value - 1).title
  }
})

const flipFrontContent = computed(() => {
  if (flipDirection.value === 'next') {
    return getPageContent(currentPage.value).text
  } else {
    return getPageContent(currentPage.value - 1).text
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
    return getPageContent(currentPage.value + 1).title
  } else {
    return getPageContent(currentPage.value).title
  }
})

const flipBackContent = computed(() => {
  if (flipDirection.value === 'next') {
    return getPageContent(currentPage.value + 1).text
  } else {
    return getPageContent(currentPage.value).text
  }
})

const flipBackPageNum = computed(() => {
  if (flipDirection.value === 'next') {
    return currentPage.value + 1
  } else {
    return currentPage.value
  }
})

const flipProgress = computed(() => {
  if (!isDragging.value && !isFlipping.value) return 0
  const dragDistance = dragCurrentX.value - dragStartX.value
  const maxDistance = bookWidth.value * 0.7
  if (flipDirection.value === 'next') {
    return Math.max(0, Math.min(1, -dragDistance / maxDistance))
  } else {
    return Math.max(0, Math.min(1, dragDistance / maxDistance))
  }
})

const leftPageStyle = computed(() => ({
  opacity: isDragging.value || isFlipping.value ? (flipDirection.value === 'prev' ? 1 : 0) : 1
}))

const rightPageStyle = computed(() => ({
  opacity: isDragging.value || isFlipping.value ? (flipDirection.value === 'next' ? 1 : 0) : 1
}))

const flipPageStyle = computed(() => {
  if (!isDragging.value && !isFlipping.value) {
    return { display: 'none' }
  }
  const progress = flipProgress.value
  const rotateY = flipDirection.value === 'next' 
    ? -progress * 180 
    : 180 - progress * 180
  const leftPos = flipDirection.value === 'next' ? '400px' : '0px'
  return {
    display: 'block',
    left: leftPos,
    transform: 'perspective(2000px) rotateY(' + rotateY + 'deg)',
    transformOrigin: flipDirection.value === 'next' ? 'left center' : 'right center',
    zIndex: 100
  }
})

const paperFrontStyle = computed(() => {
  const progress = flipProgress.value
  const bendAngle = progress * 15
  return {
    transform: 'perspective(1000px) rotateX(' + bendAngle + 'deg)',
    transformOrigin: flipDirection.value === 'next' ? 'left top' : 'right top',
    backfaceVisibility: 'hidden'
  }
})

const paperBackStyle = computed(() => {
  const progress = flipProgress.value
  const bendAngle = (1 - progress) * 15
  return {
    transform: 'rotateY(180deg) perspective(1000px) rotateX(-' + bendAngle + 'deg)',
    transformOrigin: flipDirection.value === 'next' ? 'left top' : 'right top',
    backfaceVisibility: 'hidden'
  }
})

function handleMouseDown(e) {
  if (isFlipping.value) return
  const rect = bookRef.value?.getBoundingClientRect()
  if (!rect) return
  const mouseX = e.clientX - rect.left
  const totalWidth = bookWidth.value * 2
  
  if (mouseX > totalWidth * 0.7) {
    if (currentPage.value >= totalPages.value) return
    flipDirection.value = 'next'
  } else if (mouseX < totalWidth * 0.3) {
    if (currentPage.value <= 1) return
    flipDirection.value = 'prev'
  } else {
    return
  }
  
  isDragging.value = true
  hasInteracted.value = true
  dragStartX.value = e.clientX
  dragCurrentX.value = e.clientX
  
  boundMouseMove = handleMouseMove
  boundMouseUp = handleMouseUp
  window.addEventListener('mousemove', boundMouseMove)
  window.addEventListener('mouseup', boundMouseUp)
}

function handleMouseMove(e) {
  if (!isDragging.value) return
  dragCurrentX.value = e.clientX
}

function handleMouseUp() {
  if (boundMouseMove) {
    window.removeEventListener('mousemove', boundMouseMove)
    boundMouseMove = null
  }
  if (boundMouseUp) {
    window.removeEventListener('mouseup', boundMouseUp)
    boundMouseUp = null
  }
  if (!isDragging.value) return
  isDragging.value = false
  const progress = flipProgress.value
  if (progress > 0.3) {
    completeFlip()
  } else {
    bounceBack()
  }
}

function completeFlip() {
  isFlipping.value = true
  const startProgress = flipProgress.value
  const duration = 250
  const startTime = Date.now()
  
  function animate() {
    const elapsed = Date.now() - startTime
    const t = Math.min(1, elapsed / duration)
    const easeOut = 1 - Math.pow(1 - t, 3)
    const currentProgress = startProgress + (1 - startProgress) * easeOut
    const dragDistance = (flipDirection.value === 'next' ? -1 : 1) * currentProgress * bookWidth.value * 0.7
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
  const duration = 200
  const startTime = Date.now()
  
  function animate() {
    const elapsed = Date.now() - startTime
    const t = Math.min(1, elapsed / duration)
    const easeOut = 1 - Math.pow(1 - t, 2)
    const currentProgress = startProgress * (1 - easeOut)
    const dragDistance = (flipDirection.value === 'next' ? -1 : 1) * currentProgress * bookWidth.value * 0.7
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
  dragCurrentX.value = 0
}

function nextPage() {
  if (currentPage.value < totalPages.value && !isFlipping.value) {
    flipDirection.value = 'next'
    isDragging.value = true
    hasInteracted.value = true
    dragStartX.value = 0
    dragCurrentX.value = -bookWidth.value * 0.7
    completeFlip()
  }
}

function prevPage() {
  if (currentPage.value > 1 && !isFlipping.value) {
    flipDirection.value = 'prev'
    isDragging.value = true
    hasInteracted.value = true
    dragStartX.value = 0
    dragCurrentX.value = bookWidth.value * 0.7
    completeFlip()
  }
}

function handleKeyDown(e) {
  if (e.key === 'ArrowRight' || e.key === ' ') {
    e.preventDefault()
    nextPage()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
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
  background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
  position: relative;
}

.book-shadow {
  position: absolute;
  width: 860px;
  height: 630px;
  background: rgba(0, 0, 0, 0.12);
  border-radius: 10px;
  filter: blur(35px);
  transform: translateY(25px);
}

.book {
  position: relative;
  width: 800px;
  height: 600px;
  display: flex;
  perspective: 2500px;
  transform-style: preserve-3d;
  user-select: none;
}

.page {
  position: relative;
  width: 400px;
  height: 600px;
  background: #fdfcfa;
  overflow: hidden;
  cursor: grab;
  transition: opacity 0.15s ease;
}

.page:active {
  cursor: grabbing;
}

.left-page {
  border-radius: 8px 0 0 8px;
  box-shadow: inset -10px 0 25px rgba(0, 0, 0, 0.06), 3px 0 12px rgba(0, 0, 0, 0.04);
  background: linear-gradient(to right, #f8f6f2 0%, #fdfcfa 15%);
}

.right-page {
  border-radius: 0 8px 8px 0;
  box-shadow: inset 10px 0 25px rgba(0, 0, 0, 0.06), -3px 0 12px rgba(0, 0, 0, 0.04);
  background: linear-gradient(to left, #f8f6f2 0%, #fdfcfa 15%);
}

.page-content {
  padding: 42px 38px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.page-header {
  font-size: 17px;
  font-weight: 500;
  color: #3a3a3a;
  margin-bottom: 22px;
  text-align: center;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  letter-spacing: 3px;
}

.page-text {
  flex: 1;
  font-size: 15px;
  line-height: 1.85;
  color: #2a2a2a;
  text-align: justify;
  text-indent: 2em;
  letter-spacing: 0.8px;
  overflow: hidden;
}

.page-footer {
  font-size: 13px;
  color: #8a8a8a;
  text-align: center;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.03);
  margin-top: auto;
}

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

.paper-face {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #fdfcfa;
  backface-visibility: hidden;
  transform-style: preserve-3d;
  overflow: hidden;
}

.paper-front {
  border-radius: 0 8px 8px 0;
  box-shadow: inset 10px 0 25px rgba(0, 0, 0, 0.06), 5px 0 18px rgba(0, 0, 0, 0.08);
  background: linear-gradient(to left, #f5f3ef 0%, #fdfcfa 15%);
}

.paper-back {
  border-radius: 8px 0 0 8px;
  box-shadow: inset -10px 0 25px rgba(0, 0, 0, 0.06), -5px 0 18px rgba(0, 0, 0, 0.08);
  background: linear-gradient(to right, #f5f3ef 0%, #fdfcfa 15%);
  transform: rotateY(180deg);
}

.page-indicator {
  position: absolute;
  bottom: -45px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 14px;
  color: #777;
  background: rgba(255, 255, 255, 0.7);
  padding: 6px 18px;
  border-radius: 20px;
}

.book::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 8px;
  bottom: 8px;
  width: 3px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.03), rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0.03));
  transform: translateX(-50%);
  z-index: 50;
  border-radius: 2px;
}

.book::after {
  content: '';
  position: absolute;
  top: -6px;
  left: -6px;
  right: -6px;
  bottom: -6px;
  background: linear-gradient(135deg, #7a6548 0%, #5a4638 100%);
  border-radius: 14px;
  z-index: -1;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.25), 0 8px 25px rgba(0, 0, 0, 0.18);
}
</style>
