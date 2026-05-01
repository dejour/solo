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
            :d="isHovered ? blobPathHover : blobPath"
            class="blob-path"
          />
        </clipPath>

        <!-- 文字环绕路径 - 与 Blob 路径形状完全相同，只是缩放不同 -->
        <!-- 正常状态：在 blob 外侧，比 blob 稍大 -->
        <path
          :d="textPathNormal"
          id="textPathNormal"
          fill="none"
          stroke="none"
        />

        <!-- 悬停状态：在 blob 内侧，比 blob 稍小 -->
        <path
          :d="textPathHover"
          id="textPathHover"
          fill="none"
          stroke="none"
        />

        <!-- 渐变发光效果 -->
        <radialGradient id="blobGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:rgba(255,180,130,0.5)" />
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

      <!-- 环绕文字 - 正常状态（外侧） -->
      <g 
        class="text-group text-group-normal" 
        :class="{ 'text-group-hidden': isHovered }"
      >
        <text class="circling-text">
          <textPath
            href="#textPathNormal"
            :startOffset="scrollOffset"
            method="align"
          >
            {{ repeatedText }}
          </textPath>
        </text>
      </g>

      <!-- 环绕文字 - 悬停状态（内侧，与图片重叠） -->
      <g 
        class="text-group text-group-hover-state" 
        :class="{ 'text-group-visible': isHovered }"
      >
        <text class="circling-text circling-text-hover">
          <textPath
            href="#textPathHover"
            :startOffset="scrollOffset"
            method="align"
          >
            {{ repeatedText }}
          </textPath>
        </text>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const isHovered = ref(false)
const scrollOffset = ref('0%')

// 图片 URL
const imageUrl = ref('https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=800&h=800&fit=crop')

// 重复的短文案
const baseText = 'CREATIVE DESIGN • '
const repeatedText = baseText.repeat(20)

// 中心点
const centerX = 300
const centerY = 300

// 核心 Blob 路径参数 - 使用更不规则的有机形状
// 所有路径都基于这个基础形状缩放

// 基础 Blob 路径（正常状态）
// 使用更复杂的贝塞尔曲线，有多个不规则的凸起和凹陷
const blobPath = ref(
  'M300,90 ' +           // 顶部 - 略微偏右的凸起
  'C385,65 455,95 495,160 ' +  // 右上 - 较大凸起
  'C535,225 545,295 515,345 ' +  // 右侧 - 平缓凹陷
  'C485,395 465,435 420,475 ' +  // 右下 - 凹陷
  'C375,515 325,530 300,525 ' +  // 底部 - 略微偏左的凸起
  'C250,535 200,510 160,470 ' +  // 左下 - 凸起
  'C120,430 85,380 70,325 ' +    // 左侧 - 凹陷
  'C55,270 65,215 95,170 ' +    // 左上 - 凸起
  'C125,125 175,95 235,80 ' +   // 顶部左侧
  'C275,70 290,75 300,90 Z'      // 闭合
)

// 悬停时的 Blob 路径 - 比正常状态稍微放大一点
const blobPathHover = ref(
  'M300,75 ' +           
  'C395,45 470,80 515,150 ' +  
  'C560,220 570,295 535,350 ' +  
  'C500,405 475,450 425,495 ' +  
  'C375,540 320,555 300,545 ' +  
  'C245,560 190,530 145,485 ' +  
  'C100,440 70,385 55,325 ' +    
  'C40,265 55,205 90,155 ' +    
  'C125,105 185,70 250,55 ' +   
  'C285,45 295,60 300,75 Z'      
)

// 文字路径（正常状态）- 与 Blob 形状完全相同，但比 blobPath 稍大
// 这样文字会紧贴 blob 外侧
const textPathNormal = ref(
  'M300,65 ' +           
  'C400,30 485,70 530,145 ' +  
  'C575,220 585,300 550,360 ' +  
  'C515,420 485,470 430,520 ' +  
  'C375,570 310,590 300,580 ' +  
  'C235,600 165,560 110,505 ' +  
  'C55,450 20,380 10,315 ' +    
  'C0,250 25,180 70,125 ' +    
  'C115,70 190,30 265,15 ' +   
  'C305,5 295,45 300,65 Z'      
)

// 文字路径（悬停状态）- 与 Blob 形状完全相同，但比 blobPathHover 稍小
// 这样文字会紧贴 blob 内侧，与图片重叠
const textPathHover = ref(
  'M300,110 ' +           
  'C370,90 435,115 465,170 ' +  
  'C495,225 500,285 475,330 ' +  
  'C450,375 435,410 400,440 ' +  
  'C365,470 325,485 300,480 ' +  
  'C260,490 220,475 190,445 ' +  
  'C160,415 140,375 130,335 ' +    
  'C120,295 130,255 155,220 ' +    
  'C180,185 220,160 265,150 ' +   
  'C290,145 295,100 300,110 Z'      
)

// 动画循环
let animationId = null
let lastTime = 0
const scrollSpeed = 0.03 // 滚动速度

const animate = (currentTime) => {
  if (lastTime === 0) {
    lastTime = currentTime
  }
  
  const deltaTime = currentTime - lastTime
  lastTime = currentTime

  // 更新滚动偏移量
  let offset = parseFloat(scrollOffset.value) + (deltaTime * scrollSpeed)
  if (offset >= 100) {
    offset -= 100
  }
  scrollOffset.value = offset + '%'
  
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
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  filter: drop-shadow(0 8px 25px rgba(139, 69, 19, 0.12));
}

.blob-svg.blob-hover {
  transform: scale(1.02);
  filter: drop-shadow(0 15px 40px rgba(139, 69, 19, 0.2));
}

.blob-path {
  transition: d 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.blob-image {
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: center center;
}

.blob-image.blob-image-hover {
  transform: scale(1.08);
}

/* 发光效果 */
.blob-glow {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.blob-glow-active {
  opacity: 0.9;
}

/* 文字组 - 正常状态（外侧） */
.text-group-normal {
  opacity: 1;
  transition: opacity 0.25s ease;
}

.text-group-normal.text-group-hidden {
  opacity: 0;
}

/* 文字组 - 悬停状态（内侧） */
.text-group-hover-state {
  opacity: 0;
  transition: opacity 0.25s ease;
}

.text-group-hover-state.text-group-visible {
  opacity: 1;
}

/* 环绕文字样式 - 正常状态 */
.circling-text {
  font-family: 'Helvetica Neue', Arial, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.8px;
  text-transform: uppercase;
  fill: #8b4513;
  transition: all 0.3s ease;
}

/* 环绕文字样式 - 悬停状态（白色，有阴影） */
.circling-text-hover {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 1.5px;
  fill: #ffffff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6),
               0 0 12px rgba(0, 0, 0, 0.4);
}

/* 响应式 */
@media (max-width: 600px) {
  .blob-svg {
    width: 380px;
    height: 380px;
  }
  
  .circling-text {
    font-size: 7.5px;
    letter-spacing: 1.2px;
  }
  
  .circling-text-hover {
    font-size: 7px;
    letter-spacing: 1px;
  }
}
</style>