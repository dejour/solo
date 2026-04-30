<template>
  <div class="carousel-container">
    <div class="corridor-stage">
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20mystical%20forest%20with%20glowing%20fireflies%20at%20night%20magical%20nature%20scene&image_size=portrait_4_3" 
             alt="Mystical Forest" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20serene%20mountain%20lake%20with%20snowy%20peaks%20reflection%20peaceful%20nature&image_size=portrait_4_3" 
             alt="Mountain Lake" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20ancient%20Japanese%20temple%20with%20cherry%20blossoms%20spring%20season%20peaceful&image_size=portrait_4_3" 
             alt="Japanese Temple" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20cosmic%20nebula%20with%20stars%20and%20galaxies%20deep%20space%20purple%20blue&image_size=portrait_4_3" 
             alt="Cosmic Nebula" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20tropical%20beach%20sunset%20with%20palm%20trees%20golden%20hour%20ocean&image_size=portrait_4_3" 
             alt="Tropical Beach" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20misty%20waterfall%20in%20rainforest%20lush%20green%20vegetation%20exotic%20nature&image_size=portrait_4_3" 
             alt="Rainforest Waterfall" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20northern%20lights%20aurora%20borealis%20over%20snowy%20mountains%20winter%20night&image_size=portrait_4_3" 
             alt="Northern Lights" class="card-image" />
      </div>
      <div class="corridor-card">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vertical%20portrait%20of%20autumn%20forest%20with%20colorful%20fall%20leaves%20orange%20red%20golden%20season&image_size=portrait_4_3" 
             alt="Autumn Forest" class="card-image" />
      </div>
    </div>
    
    <div class="fade-mask fade-left"></div>
    <div class="fade-mask fade-right"></div>
  </div>
</template>

<script setup>
</script>

<style scoped>
/* ============================================
   透视图片走廊（增强透视版）
   
   核心优化：
   1. 增大卡片大小差异：近处 scale 1.2，远处 scale 0.35
   2. 增大倾斜角度：近处 rotateY 35°（明显向内倾斜）
   3. 增大 translateZ 差异：近处 translateZ 200px（靠近镜头），远处 translateZ -600px（远离）
   4. 调整 perspective：增强透视感
   
   关键视觉差异：
   - 左侧卡片：大(scale 1.2)、向右内侧倾斜(rotateY 35°)、靠近镜头(translateZ 200px)
   - 中间卡片：极小(scale 0.35)、无倾斜、远离镜头(translateZ -600px)
   - 右侧卡片：大(scale 1.2)、向左内侧倾斜(rotateY -35°)、靠近镜头(translateZ 200px)
   ============================================ */

/* 容器 - 增强 3D 透视环境 */
.carousel-container {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background: linear-gradient(135deg, #0a0a14 0%, #141428 50%, #1a1a3c 100%);
  
  /* 增强透视：减小 perspective 值，让透视感更强烈 */
  perspective: 1200px;
  perspective-origin: 50% 50%;
}

/* 3D 舞台 */
.corridor-stage {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

/* 卡片基础样式 */
.corridor-card {
  position: absolute;
  left: 50%;
  top: 50%;
  transform-style: preserve-3d;
  display: flex;
  justify-content: center;
  align-items: center;
  
  /* 动画：24秒周期，线性缓动，无限循环 */
  animation: corridorFlow 24s linear infinite;
}

/* 
   卡片分布策略：
   动画周期 24秒
   8张卡片，每张间隔 24/8 = 3秒
   
   通过负延迟让卡片从动画的不同位置开始
   这样在 t=0 时刻，8张卡片分布在走廊的不同位置
   
   延迟计算：
   card1: -21s = 3s 位置（刚进入左近处）
   card2: -18s = 6s 位置（左近处）
   card3: -15s = 9s 位置（左中）
   card4: -12s = 12s 位置（左远）
   card5: -9s = 15s 位置（中心）
   card6: -6s = 18s 位置（右远）
   card7: -3s = 21s 位置（右中）
   card8: 0s = 0s 位置（左外侧，刚要进入）
*/
.corridor-card:nth-child(1) { animation-delay: -21s; }
.corridor-card:nth-child(2) { animation-delay: -18s; }
.corridor-card:nth-child(3) { animation-delay: -15s; }
.corridor-card:nth-child(4) { animation-delay: -12s; }
.corridor-card:nth-child(5) { animation-delay: -9s; }
.corridor-card:nth-child(6) { animation-delay: -6s; }
.corridor-card:nth-child(7) { animation-delay: -3s; }
.corridor-card:nth-child(8) { animation-delay: 0s; }

/* 图片样式 */
.card-image {
  width: 200px;
  height: 300px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 
    0 20px 50px rgba(0, 0, 0, 0.6),
    0 0 30px rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(255, 255, 255, 0.15);
}

/* ============================================
   核心动画：走廊流动（增强透视版）
   
   动画周期 24秒
   
   关键视觉差异：
   - 左侧近处：scale 1.2 (大) + rotateY 35° (明显向右倾斜) + translateZ 200px (靠近镜头)
   - 中心远处：scale 0.35 (极小) + rotateY 0° (无倾斜) + translateZ -600px (远离镜头)
   - 右侧近处：scale 1.2 (大) + rotateY -35° (明显向左倾斜) + translateZ 200px (靠近镜头)
   
   时间轴：
   0% (0s):      左外侧 - 不可见
   12.5% (3s):   刚进入左近处 - 开始可见
   25% (6s):     左近处 - 最大、最倾斜、最靠近镜头
   37.5% (9s):   左中 - 较大、较倾斜
   50% (12s):    左远 - 中等、轻微倾斜
   62.5% (15s):  中心 - 最小、无倾斜、最远离
   75% (18s):    右远 - 中等、轻微倾斜
   87.5% (21s):  右中 - 较大、较倾斜
   100% (24s):   右近处 - 最大、最倾斜、最靠近镜头
   ============================================ */

@keyframes corridorFlow {
  /* 0%: 左外侧 - 准备进入，不可见 */
  0% {
    transform: 
      translate(-50%, -50%)
      translateX(-1400px)
      translateZ(100px)
      scale(1.1)
      rotateY(38deg);
    opacity: 0;
    z-index: 100;
  }
  
  /* 12.5%: 刚进入左近处 - 开始可见 */
  12.5% {
    transform: 
      translate(-50%, -50%)
      translateX(-1050px)
      translateZ(180px)
      scale(1.18)
      rotateY(36deg);
    opacity: 1;
    z-index: 100;
  }
  
  /* 25%: 左近处 - 最大、最倾斜、最靠近镜头 */
  25% {
    transform: 
      translate(-50%, -50%)
      translateX(-700px)
      translateZ(200px)
      scale(1.2)
      rotateY(35deg);
    opacity: 1;
    z-index: 100;
  }
  
  /* 37.5%: 左中 - 较大、较倾斜 */
  37.5% {
    transform: 
      translate(-50%, -50%)
      translateX(-400px)
      translateZ(-50px)
      scale(0.9)
      rotateY(22deg);
    opacity: 0.92;
    z-index: 85;
  }
  
  /* 50%: 左远 - 中等、轻微倾斜 */
  50% {
    transform: 
      translate(-50%, -50%)
      translateX(-180px)
      translateZ(-300px)
      scale(0.6)
      rotateY(10deg);
    opacity: 0.75;
    z-index: 60;
  }
  
  /* 62.5%: 中心 - 最小、无倾斜、最远离 */
  62.5% {
    transform: 
      translate(-50%, -50%)
      translateX(0px)
      translateZ(-600px)
      scale(0.35)
      rotateY(0deg);
    opacity: 0.5;
    z-index: 35;
  }
  
  /* 75%: 右远 - 中等、轻微倾斜 */
  75% {
    transform: 
      translate(-50%, -50%)
      translateX(180px)
      translateZ(-300px)
      scale(0.6)
      rotateY(-10deg);
    opacity: 0.75;
    z-index: 60;
  }
  
  /* 87.5%: 右中 - 较大、较倾斜 */
  87.5% {
    transform: 
      translate(-50%, -50%)
      translateX(400px)
      translateZ(-50px)
      scale(0.9)
      rotateY(-22deg);
    opacity: 0.92;
    z-index: 85;
  }
  
  /* 100%: 右近处 - 最大、最倾斜、最靠近镜头 */
  100% {
    transform: 
      translate(-50%, -50%)
      translateX(1050px)
      translateZ(180px)
      scale(1.18)
      rotateY(-36deg);
    opacity: 1;
    z-index: 100;
  }
}

/* ============================================
   渐变遮罩层
   隐藏两端，增强走廊沉浸感
   ============================================ */

.fade-mask {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 10%;
  pointer-events: none;
  z-index: 1000;
}

.fade-mask.fade-left {
  left: 0;
  background: linear-gradient(
    to right,
    #0a0a14 0%,
    #0a0a14 20%,
    transparent 100%
  );
}

.fade-mask.fade-right {
  right: 0;
  background: linear-gradient(
    to left,
    #0a0a14 0%,
    #0a0a14 20%,
    transparent 100%
  );
}

/* ============================================
   响应式设计
   ============================================ */

@media (max-width: 768px) {
  .carousel-container {
    perspective: 1000px;
  }
  
  .card-image {
    width: 140px;
    height: 210px;
  }
  
  .corridor-card {
    animation: corridorFlowTablet 20s linear infinite;
  }
  
  .fade-mask {
    width: 12%;
  }
}

@keyframes corridorFlowTablet {
  0% {
    transform: translate(-50%, -50%) translateX(-1100px) translateZ(80px) scale(1.05) rotateY(32deg);
    opacity: 0; z-index: 100;
  }
  12.5% {
    transform: translate(-50%, -50%) translateX(-800px) translateZ(140px) scale(1.1) rotateY(30deg);
    opacity: 1; z-index: 100;
  }
  25% {
    transform: translate(-50%, -50%) translateX(-550px) translateZ(160px) scale(1.12) rotateY(28deg);
    opacity: 1; z-index: 100;
  }
  37.5% {
    transform: translate(-50%, -50%) translateX(-300px) translateZ(-40px) scale(0.82) rotateY(18deg);
    opacity: 0.92; z-index: 85;
  }
  50% {
    transform: translate(-50%, -50%) translateX(-140px) translateZ(-240px) scale(0.55) rotateY(8deg);
    opacity: 0.75; z-index: 60;
  }
  62.5% {
    transform: translate(-50%, -50%) translateX(0px) translateZ(-480px) scale(0.32) rotateY(0deg);
    opacity: 0.5; z-index: 35;
  }
  75% {
    transform: translate(-50%, -50%) translateX(140px) translateZ(-240px) scale(0.55) rotateY(-8deg);
    opacity: 0.75; z-index: 60;
  }
  87.5% {
    transform: translate(-50%, -50%) translateX(300px) translateZ(-40px) scale(0.82) rotateY(-18deg);
    opacity: 0.92; z-index: 85;
  }
  100% {
    transform: translate(-50%, -50%) translateX(800px) translateZ(140px) scale(1.1) rotateY(-30deg);
    opacity: 1; z-index: 100;
  }
}

@media (max-width: 480px) {
  .carousel-container {
    perspective: 900px;
  }
  
  .card-image {
    width: 110px;
    height: 165px;
  }
  
  .corridor-card {
    animation: corridorFlowMobile 18s linear infinite;
  }
  
  .fade-mask {
    width: 15%;
  }
}

@keyframes corridorFlowMobile {
  0% {
    transform: translate(-50%, -50%) translateX(-900px) translateZ(60px) scale(1.0) rotateY(28deg);
    opacity: 0; z-index: 100;
  }
  12.5% {
    transform: translate(-50%, -50%) translateX(-650px) translateZ(100px) scale(1.05) rotateY(26deg);
    opacity: 1; z-index: 100;
  }
  25% {
    transform: translate(-50%, -50%) translateX(-450px) translateZ(120px) scale(1.08) rotateY(24deg);
    opacity: 1; z-index: 100;
  }
  37.5% {
    transform: translate(-50%, -50%) translateX(-250px) translateZ(-30px) scale(0.78) rotateY(15deg);
    opacity: 0.92; z-index: 85;
  }
  50% {
    transform: translate(-50%, -50%) translateX(-110px) translateZ(-200px) scale(0.52) rotateY(6deg);
    opacity: 0.75; z-index: 60;
  }
  62.5% {
    transform: translate(-50%, -50%) translateX(0px) translateZ(-400px) scale(0.3) rotateY(0deg);
    opacity: 0.5; z-index: 35;
  }
  75% {
    transform: translate(-50%, -50%) translateX(110px) translateZ(-200px) scale(0.52) rotateY(-6deg);
    opacity: 0.75; z-index: 60;
  }
  87.5% {
    transform: translate(-50%, -50%) translateX(250px) translateZ(-30px) scale(0.78) rotateY(-15deg);
    opacity: 0.92; z-index: 85;
  }
  100% {
    transform: translate(-50%, -50%) translateX(650px) translateZ(100px) scale(1.05) rotateY(-26deg);
    opacity: 1; z-index: 100;
  }
}
</style>
