<template>
  <div class="blob-container">
    <svg
      viewBox="0 0 600 600"
      xmlns="http://www.w3.org/2000/svg"
      class="blob-svg"
      :class="{ 'blob-hover': isHovered }"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
    >
      <defs>
        <!-- Blob 裁剪路径 - 不规则有机形状 -->
        <clipPath id="blobClip">
          <path
            :d="blobPath"
            class="blob-path"
          />
        </clipPath>

        <!-- 上半部分文字路径（顺时针，从左中到右中，沿顶部外凸） -->
        <path
          :d="textPathTop"
          id="textPathTop"
          fill="none"
        />

        <!-- 下半部分文字路径（逆时针，从右中到左中，沿底部外凸） -->
        <!-- 注意：这个路径是逆时针的，所以文字会在路径"上方"（外侧）正立显示 -->
        <path
          :d="textPathBottom"
          id="textPathBottom"
          fill="none"
        />

        <!-- 渐变发光效果 -->
        <radialGradient id="blobGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:rgba(255,180,130,0.4)" />
          <stop offset="60%" style="stop-color:rgba(255,150,100,0.2)" />
          <stop offset="100%" style="stop-color:rgba(255,120,80,0)" />
        </radialGradient>
      </defs>

      <!-- Blob 发光背景 -->
      <ellipse
        cx="300"
        cy="300"
        rx="290"
        ry="290"
        fill="url(#blobGlow)"
        class="blob-glow"
        :class="{ 'blob-glow-active': isHovered }"
      />

      <!-- 裁剪后的图片 -->
      <g clip-path="url(#blobClip)" class="image-group">
        <image
          :href="imageUrl"
          x="80"
          y="80"
          width="440"
          height="440"
          preserveAspectRatio="xMidYMid slice"
          class="blob-image"
          :class="{ 'blob-image-hover': isHovered }"
        />
      </g>

      <!-- 环绕文字 - 上半部分 -->
      <g class="text-group" :class="{ 'text-group-hover': isHovered }">
        <text class="circling-text">
          <textPath
            href="#textPathTop"
            :startOffset="scrollOffsetTop"
            method="align"
          >
            {{ repeatedText }}
          </textPath>
        </text>
      </g>

      <!-- 环绕文字 - 下半部分 -->
      <g class="text-group" :class="{ 'text-group-hover': isHovered }">
        <text class="circling-text">
          <textPath
            href="#textPathBottom"
            :startOffset="scrollOffsetBottom"
            method="align"
          >
            {{ repeatedText }}
          </textPath>
        </text>
      </g>

      <!-- 悬停时的半透明覆盖层 -->
      <path
        :d="blobPath"
        class="overlay-path"
        :class="{ 'overlay-path-active': isHovered }"
      />
    </svg>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const isHovered = ref(false)
const scrollOffsetTop = ref('0%')
const scrollOffsetBottom = ref('0%')

// 图片 URL
const imageUrl = ref('https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=800&h=800&fit=crop')

// 重复的短文案
const baseText = 'CREATIVE DESIGN • '
const repeatedText = baseText.repeat(12)

// 不规则 Blob 路径 - 使用更复杂的贝塞尔曲线创建有机形状
const blobPath = ref(
  'M300,70 ' +
  'C400,40 480,80 520,150 ' +
  'C550,200 540,260 510,300 ' +
  'C480,340 460,400 400,460 ' +
  'C340,520 280,530 220,500 ' +
  'C160,470 80,420 60,360 ' +
  'C40,300 50,240 90,200 ' +
  'C130,160 200,100 300,70 Z'
)

// 上半部分文字路径（顺时针，从左中到右中，沿顶部外凸）
// 路径方向：从左(60,300) → 左上 → 顶部 → 右上 → 右(540,300)
// 顺时针方向，文字在路径"左侧"（外侧）正立显示
const textPathTop = ref(
  'M60,300 ' +
  'C40,220 60,140 120,100 ' +
  'C180,60 240,40 300,40 ' +
  'C360,40 420,60 480,100 ' +
  'C540,140 560,220 540,300'
)

// 下半部分文字路径（逆时针，从右中到左中，沿底部外凸）
// 路径方向：从右(540,300) → 右下 → 底部 → 左下 → 左(60,300)
// 逆时针方向，文字在路径"左侧"（外侧）正立显示
const textPathBottom = ref(
  'M540,300 ' +
  'C560,380 540,460 480,500 ' +
  'C420,540 360,560 300,560 ' +
  'C240,560 180,540 120,500 ' +
  'C60,460 40,380 60,300'
)

// 动画循环
let animationId = null
let lastTime = 0
const scrollSpeed = 0.035 // 滚动速度

const animate = (currentTime) => {
  if (lastTime === 0) {
    lastTime = currentTime
  }
  
  const deltaTime = currentTime - lastTime
  lastTime = currentTime

  // 更新上半部分滚动偏移量
  let offsetTop = parseFloat(scrollOffsetTop.value) + (deltaTime * scrollSpeed)
  if (offsetTop >= 100) {
    offsetTop -= 100
  }
  scrollOffsetTop.value = offsetTop + '%'

  // 更新下半部分滚动偏移量
  // 下半部分路径方向是逆时针（从右到左），所以滚动方向应该与上半部分相同
  let offsetBottom = parseFloat(scrollOffsetBottom.value) + (deltaTime * scrollSpeed)
  if (offsetBottom >= 100) {
    offsetBottom -= 100
  }
  scrollOffsetBottom.value = offsetBottom + '%'
  
  animationId = requestAnimationFrame(animate)
}

onMounted(() => {
  animationId = requestAnimationFrame(animate)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<style scoped>
.blob-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #fff5e6 0%, #ffe0cc 25%, #ffd4b3 50%, #ffccaa 75%, #fff5e6 100%);
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
  overflow: hidden;
}

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.blob-svg {
  width: 520px;
  height: 520px;
  cursor: pointer;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  filter: drop-shadow(0 10px 30px rgba(139, 69, 19, 0.15));
}

.blob-svg.blob-hover {
  transform: scale(1.08);
  filter: drop-shadow(0 20px 50px rgba(139, 69, 19, 0.25));
}

.blob-path {
  transition: all 0.5s ease;
}

.blob-image {
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: center center;
}

.blob-image.blob-image-hover {
  transform: scale(1.2);
}

/* 发光效果 */
.blob-glow {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.blob-glow-active {
  opacity: 0.8;
}

/* 环绕文字样式 */
.circling-text {
  font-family: 'Helvetica Neue', Arial, sans-serif;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  fill: #8b4513;
  transition: fill 0.4s ease, font-weight 0.4s ease;
}

.text-group-hover .circling-text {
  fill: #ffffff;
  font-weight: 700;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

/* 悬停时的叠加层 */
.overlay-path {
  fill: rgba(0, 0, 0, 0);
  transition: fill 0.4s ease;
  pointer-events: none;
}

.overlay-path-active {
  fill: rgba(0, 0, 0, 0.35);
}

/* 响应式 */
@media (max-width: 600px) {
  .blob-svg {
    width: 380px;
    height: 380px;
  }
  
  .circling-text {
    font-size: 9px;
    letter-spacing: 1.5px;
  }
}
</style>