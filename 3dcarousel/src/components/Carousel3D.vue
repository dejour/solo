<template>
  <div class="carousel-container">
    <div class="carousel-perspective">
      <!-- 3D 旋转轨道 -->
      <div class="carousel-rotator">
        <!-- 8 张图片卡片 - 沿 Y 轴圆周排列 -->
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20mystical%20forest%20with%20glowing%20fireflies%20at%20night%20magical%20nature%20scene&image_size=portrait_4_3" 
               alt="Mystical Forest" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20serene%20mountain%20lake%20with%20snowy%20peaks%20reflection%20peaceful%20nature&image_size=portrait_4_3" 
               alt="Mountain Lake" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20ancient%20Japanese%20temple%20with%20cherry%20blossoms%20spring%20season%20peaceful&image_size=portrait_4_3" 
               alt="Japanese Temple" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20cosmic%20nebula%20with%20stars%20and%20galaxies%20deep%20space%20purple%20blue&image_size=portrait_4_3" 
               alt="Cosmic Nebula" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20tropical%20beach%20sunset%20with%20palm%20trees%20golden%20hour%20ocean&image_size=portrait_4_3" 
               alt="Tropical Beach" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20misty%20waterfall%20in%20rainforest%20lush%20green%20vegetation%20exotic%20nature&image_size=portrait_4_3" 
               alt="Rainforest Waterfall" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20northern%20lights%20aurora%20borealis%20over%20snowy%20mountains%20winter%20night&image_size=portrait_4_3" 
               alt="Northern Lights" class="carousel-image" />
        </div>
        <div class="carousel-item">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20autumn%20forest%20with%20colorful%20fall%20leaves%20orange%20red%20golden%20season&image_size=portrait_4_3" 
               alt="Autumn Forest" class="carousel-image" />
        </div>
      </div>
    </div>
    
    <!-- 渐变遮罩层 - 增强沉浸感 -->
    <div class="fade-overlay fade-left"></div>
    <div class="fade-overlay fade-right"></div>
  </div>
</template>

<script setup>
// 纯 CSS 3D 实现，script 标签仅用于 Vue3 组件结构要求
</script>

<style scoped>
/* ============================================
   纯 CSS 3D 环形走廊轮播
   技术原理：
   1. 使用 CSS 3D 变换 (perspective, transform-style) 创建 3D 空间
   2. 将 8 张图片沿 Y 轴圆周排列（每张间隔 45°）
   3. 通过旋转整个轨道实现无限滚动效果
   4. 利用 CSS 透视自动实现"近大远小"的 3D 效果
   
   视觉效果：
   - 正面图片：最大、最清晰（最近）
   - 侧面图片：逐渐变小、透明度降低
   - 背面图片：最小、最远（模拟走廊尽头）
   ============================================ */

/* 容器 - 设置 3D 透视环境 */
.carousel-container {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background: linear-gradient(135deg, #0d0d1a 0%, #1a1a2e 50%, #16213e 100%);
  
  /* 3D 透视 - 关键参数：值越小，透视效果越强 */
  perspective: 1800px;
  perspective-origin: 50% 50%;
}

/* 3D 透视包装器 */
.carousel-perspective {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  transform-style: preserve-3d;
}

/* 旋转轨道 - 执行旋转动画 */
.carousel-rotator {
  position: relative;
  width: 200px;
  height: 300px;
  transform-style: preserve-3d;
  
  /* 无限旋转动画 - 50 秒完成一圈，线性运动 */
  animation: rotateCorridor 50s linear infinite;
}

/* 单个图片项 - 绝对定位以便沿圆周排列 */
.carousel-item {
  position: absolute;
  width: 200px;
  height: 300px;
  left: 0;
  top: 0;
  transform-origin: center center;
  transform-style: preserve-3d;
  backface-visibility: visible;
}

/* 图片样式 */
.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 16px;
  box-shadow: 
    0 30px 80px rgba(0, 0, 0, 0.6),
    0 0 50px rgba(255, 255, 255, 0.08),
    inset 0 0 20px rgba(255, 255, 255, 0.05);
  border: 3px solid rgba(255, 255, 255, 0.15);
  transition: all 0.4s ease;
}

/* 鼠标悬停效果 */
.carousel-item:hover .carousel-image {
  box-shadow: 
    0 40px 100px rgba(0, 0, 0, 0.7),
    0 0 80px rgba(255, 255, 255, 0.15),
    inset 0 0 30px rgba(255, 255, 255, 0.1);
  transform: scale(1.05);
  border-color: rgba(255, 255, 255, 0.3);
}

/* ============================================
   核心 3D 环形布局
   将 8 张图片沿 Y 轴圆周排列
   每张图片旋转 45°，并向 Z 轴正方向移动 500px
   
   布局说明：
   - 第 1 张：0° → 正前方（最大、最清晰）
   - 第 2 张：45° → 右前方
   - 第 3 张：90° → 正右侧
   - 第 4 张：135° → 右后方
   - 第 5 张：180° → 正后方（最小、最远 - 模拟走廊尽头）
   - 第 6 张：225° → 左后方
   - 第 7 张：270° → 正左侧
   - 第 8 张：315° → 左前方
   ============================================ */

/* 第 1 张 - 0° - 正前方（最近、最大） */
.carousel-item:nth-child(1) {
  transform: rotateY(0deg) translateZ(550px);
}

/* 第 2 张 - 45° - 右前方 */
.carousel-item:nth-child(2) {
  transform: rotateY(45deg) translateZ(550px);
}

/* 第 3 张 - 90° - 正右侧 */
.carousel-item:nth-child(3) {
  transform: rotateY(90deg) translateZ(550px);
}

/* 第 4 张 - 135° - 右后方 */
.carousel-item:nth-child(4) {
  transform: rotateY(135deg) translateZ(550px);
}

/* 第 5 张 - 180° - 正后方（最远、最小 - 走廊尽头） */
.carousel-item:nth-child(5) {
  transform: rotateY(180deg) translateZ(550px);
}

/* 第 6 张 - 225° - 左后方 */
.carousel-item:nth-child(6) {
  transform: rotateY(225deg) translateZ(550px);
}

/* 第 7 张 - 270° - 正左侧 */
.carousel-item:nth-child(7) {
  transform: rotateY(270deg) translateZ(550px);
}

/* 第 8 张 - 315° - 左前方 */
.carousel-item:nth-child(8) {
  transform: rotateY(315deg) translateZ(550px);
}

/* ============================================
   无限旋转动画
   让整个轨道沿 Y 轴缓慢旋转
   ============================================ */

@keyframes rotateCorridor {
  0% {
    /* 初始位置 - 不旋转 */
    transform: rotateY(0deg);
  }
  100% {
    /* 完整旋转一圈（360°） */
    transform: rotateY(360deg);
  }
}

/* ============================================
   渐变遮罩层
   实现左右两端图片的淡出效果，增强"走廊"沉浸感
   ============================================ */

.fade-overlay {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 30%;
  pointer-events: none;
  z-index: 100;
}

.fade-overlay.fade-left {
  left: 0;
  background: linear-gradient(
    to right,
    #0d0d1a 0%,
    #0d0d1a 30%,
    transparent 100%
  );
}

.fade-overlay.fade-right {
  right: 0;
  background: linear-gradient(
    to left,
    #0d0d1a 0%,
    #0d0d1a 30%,
    transparent 100%
  );
}

/* ============================================
   响应式设计
   ============================================ */

@media (max-width: 768px) {
  /* 调整容器透视 */
  .carousel-container {
    perspective: 1500px;
  }
  
  /* 调整轨道尺寸 */
  .carousel-rotator {
    width: 160px;
    height: 240px;
    /* 调整动画速度 */
    animation: rotateCorridor 45s linear infinite;
  }
  
  /* 调整图片项尺寸 */
  .carousel-item {
    width: 160px;
    height: 240px;
  }
  
  /* 调整旋转半径 */
  .carousel-item:nth-child(1) {
    transform: rotateY(0deg) translateZ(450px);
  }
  .carousel-item:nth-child(2) {
    transform: rotateY(45deg) translateZ(450px);
  }
  .carousel-item:nth-child(3) {
    transform: rotateY(90deg) translateZ(450px);
  }
  .carousel-item:nth-child(4) {
    transform: rotateY(135deg) translateZ(450px);
  }
  .carousel-item:nth-child(5) {
    transform: rotateY(180deg) translateZ(450px);
  }
  .carousel-item:nth-child(6) {
    transform: rotateY(225deg) translateZ(450px);
  }
  .carousel-item:nth-child(7) {
    transform: rotateY(270deg) translateZ(450px);
  }
  .carousel-item:nth-child(8) {
    transform: rotateY(315deg) translateZ(450px);
  }
  
  /* 调整遮罩宽度 */
  .fade-overlay {
    width: 35%;
  }
}

@media (max-width: 480px) {
  /* 调整容器透视 */
  .carousel-container {
    perspective: 1200px;
  }
  
  /* 调整轨道尺寸 */
  .carousel-rotator {
    width: 130px;
    height: 195px;
    /* 调整动画速度 */
    animation: rotateCorridor 40s linear infinite;
  }
  
  /* 调整图片项尺寸 */
  .carousel-item {
    width: 130px;
    height: 195px;
  }
  
  /* 调整旋转半径 */
  .carousel-item:nth-child(1) {
    transform: rotateY(0deg) translateZ(350px);
  }
  .carousel-item:nth-child(2) {
    transform: rotateY(45deg) translateZ(350px);
  }
  .carousel-item:nth-child(3) {
    transform: rotateY(90deg) translateZ(350px);
  }
  .carousel-item:nth-child(4) {
    transform: rotateY(135deg) translateZ(350px);
  }
  .carousel-item:nth-child(5) {
    transform: rotateY(180deg) translateZ(350px);
  }
  .carousel-item:nth-child(6) {
    transform: rotateY(225deg) translateZ(350px);
  }
  .carousel-item:nth-child(7) {
    transform: rotateY(270deg) translateZ(350px);
  }
  .carousel-item:nth-child(8) {
    transform: rotateY(315deg) translateZ(350px);
  }
  
  /* 调整遮罩宽度 */
  .fade-overlay {
    width: 40%;
  }
}
</style>
