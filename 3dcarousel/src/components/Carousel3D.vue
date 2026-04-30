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
   透视图片走廊（连续衔接版）
   
   核心设计原理：
   1. 使用一条连续的弧形走廊路径
   2. 8张卡片通过不同的 animation-delay 分布在路径上
   3. 卡片从左到右平滑流动，经过走廊的不同位置
   4. 中间远处有多张较小卡片连续衔接，无空洞
   
   路径设计（从左到右）：
   - 左侧近处：大卡片(1.0)，向右倾斜(22°)，透明(1.0)
   - 左中：较大卡片(0.9)，向右倾斜(16°)，透明(0.95)
   - 左远：中等卡片(0.75)，向右倾斜(10°)，透明(0.85)
   - 中心：最小卡片(0.5)，无倾斜，透明(0.6) - 消失点
   - 右远：中等卡片(0.75)，向左倾斜(-10°)，透明(0.85)
   - 右中：较大卡片(0.9)，向左倾斜(-16°)，透明(0.95)
   - 右侧近处：大卡片(1.0)，向左倾斜(-22°)，透明(1.0)
   
   关键技术：
   - 使用 perspective + translateZ 实现 3D 深度
   - 使用 rotateY 实现卡片向内倾斜
   - 使用 scale 实现近大远小的透视效果
   - 使用 animation-delay 实现卡片连续分布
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
  background: linear-gradient(135deg, #0a0a14 0%, #141428 50%, #1a1a3c 100%);
  
  /* 3D 透视参数 */
  perspective: 1800px;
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
  
  /* 动画：20秒周期，线性缓动，无限循环 */
  animation: corridorFlow 20s linear infinite;
}

/* 
   卡片分布策略：
   动画周期 20秒
   8张卡片，每张间隔 20/8 = 2.5秒
   
   通过负延迟让卡片从动画的不同位置开始
   这样在 t=0 时刻，8张卡片分布在走廊的不同位置
   
   延迟计算：
   card1: -17.5s = 2.5s 位置（刚进入左近处）
   card2: -15s = 5s 位置（左近处）
   card3: -12.5s = 7.5s 位置（左中）
   card4: -10s = 10s 位置（左远）
   card5: -7.5s = 12.5s 位置（中心）
   card6: -5s = 15s 位置（右远）
   card7: -2.5s = 17.5s 位置（右中）
   card8: 0s = 0s 位置（左外侧，刚要进入）
*/
.corridor-card:nth-child(1) { animation-delay: -17.5s; }
.corridor-card:nth-child(2) { animation-delay: -15s; }
.corridor-card:nth-child(3) { animation-delay: -12.5s; }
.corridor-card:nth-child(4) { animation-delay: -10s; }
.corridor-card:nth-child(5) { animation-delay: -7.5s; }
.corridor-card:nth-child(6) { animation-delay: -5s; }
.corridor-card:nth-child(7) { animation-delay: -2.5s; }
.corridor-card:nth-child(8) { animation-delay: 0s; }

/* 图片样式 */
.card-image {
  width: 220px;
  height: 330px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 
    0 20px 50px rgba(0, 0, 0, 0.6),
    0 0 30px rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(255, 255, 255, 0.15);
}

/* ============================================
   核心动画：走廊流动
   
   动画周期 20秒
   
   时间轴（20秒 = 8个关键帧 × 2.5秒/帧）：
   0% (0s):     左外侧 - 不可见
   12.5% (2.5s): 刚进入左近处
   25% (5s):    左近处 - 大，向右倾斜
   37.5% (7.5s): 左中 - 较大，向右倾斜
   50% (10s):   左远 - 中等，向右倾斜
   62.5% (12.5s): 中心 - 最小，无倾斜（消失点）
   75% (15s):   右远 - 中等，向左倾斜
   87.5% (17.5s): 右中 - 较大，向左倾斜
   100% (20s):  右近处 - 大，向左倾斜，然后淡出
   
   关键特性：
   1. 完全线性过渡，无暂停
   2. 卡片大小连续变化：1.0→0.9→0.75→0.5→0.75→0.9→1.0
   3. 倾斜角度连续变化：22°→16°→10°→0°→-10°→-16°→-22°
   4. z-index 随位置动态变化：近处在上层
   5. 8张卡片通过不同延迟分布在路径上，形成连续走廊
   ============================================ */

@keyframes corridorFlow {
  /* 0%: 左外侧 - 准备进入，不可见 */
  0% {
    transform: 
      translate(-50%, -50%)
      translateX(-1200px)
      translateZ(0px)
      scale(1.0)
      rotateY(25deg);
    opacity: 0;
    z-index: 100;
  }
  
  /* 12.5%: 刚进入左近处 - 开始可见 */
  12.5% {
    transform: 
      translate(-50%, -50%)
      translateX(-950px)
      translateZ(0px)
      scale(1.0)
      rotateY(22deg);
    opacity: 1;
    z-index: 100;
  }
  
  /* 25%: 左近处 - 大卡片，向右倾斜 */
  25% {
    transform: 
      translate(-50%, -50%)
      translateX(-700px)
      translateZ(-50px)
      scale(0.95)
      rotateY(18deg);
    opacity: 0.98;
    z-index: 95;
  }
  
  /* 37.5%: 左中 - 较大卡片，向右倾斜 */
  37.5% {
    transform: 
      translate(-50%, -50%)
      translateX(-450px)
      translateZ(-150px)
      scale(0.82)
      rotateY(12deg);
    opacity: 0.9;
    z-index: 85;
  }
  
  /* 50%: 左远 - 中等卡片，向右倾斜 */
  50% {
    transform: 
      translate(-50%, -50%)
      translateX(-220px)
      translateZ(-280px)
      scale(0.65)
      rotateY(6deg);
    opacity: 0.75;
    z-index: 65;
  }
  
  /* 62.5%: 中心 - 最小卡片，无倾斜（消失点） */
  62.5% {
    transform: 
      translate(-50%, -50%)
      translateX(0px)
      translateZ(-380px)
      scale(0.52)
      rotateY(0deg);
    opacity: 0.6;
    z-index: 52;
  }
  
  /* 75%: 右远 - 中等卡片，向左倾斜 */
  75% {
    transform: 
      translate(-50%, -50%)
      translateX(220px)
      translateZ(-280px)
      scale(0.65)
      rotateY(-6deg);
    opacity: 0.75;
    z-index: 65;
  }
  
  /* 87.5%: 右中 - 较大卡片，向左倾斜 */
  87.5% {
    transform: 
      translate(-50%, -50%)
      translateX(450px)
      translateZ(-150px)
      scale(0.82)
      rotateY(-12deg);
    opacity: 0.9;
    z-index: 85;
  }
  
  /* 100%: 右近处 - 大卡片，向左倾斜，然后淡出 */
  100% {
    transform: 
      translate(-50%, -50%)
      translateX(950px)
      translateZ(0px)
      scale(1.0)
      rotateY(-22deg);
    opacity: 1;
    z-index: 100;
  }
}

/* ============================================
   渐变遮罩层
   隐藏两端，增强走廊沉浸感
   调整为较窄的遮罩，显示更多卡片
   ============================================ */

.fade-mask {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 12%;
  pointer-events: none;
  z-index: 1000;
}

.fade-mask.fade-left {
  left: 0;
  background: linear-gradient(
    to right,
    #0a0a14 0%,
    #0a0a14 30%,
    transparent 100%
  );
}

.fade-mask.fade-right {
  right: 0;
  background: linear-gradient(
    to left,
    #0a0a14 0%,
    #0a0a14 30%,
    transparent 100%
  );
}

/* ============================================
   响应式设计
   ============================================ */

@media (max-width: 768px) {
  .carousel-container {
    perspective: 1500px;
  }
  
  .card-image {
    width: 160px;
    height: 240px;
  }
  
  .corridor-card {
    animation: corridorFlowTablet 18s linear infinite;
  }
  
  .fade-mask {
    width: 15%;
  }
}

@keyframes corridorFlowTablet {
  0% {
    transform: translate(-50%, -50%) translateX(-950px) translateZ(0px) scale(0.95) rotateY(22deg);
    opacity: 0; z-index: 100;
  }
  12.5% {
    transform: translate(-50%, -50%) translateX(-750px) translateZ(0px) scale(0.95) rotateY(18deg);
    opacity: 1; z-index: 100;
  }
  25% {
    transform: translate(-50%, -50%) translateX(-550px) translateZ(-40px) scale(0.88) rotateY(14deg);
    opacity: 0.98; z-index: 95;
  }
  37.5% {
    transform: translate(-50%, -50%) translateX(-350px) translateZ(-120px) scale(0.75) rotateY(9deg);
    opacity: 0.9; z-index: 85;
  }
  50% {
    transform: translate(-50%, -50%) translateX(-170px) translateZ(-220px) scale(0.6) rotateY(4.5deg);
    opacity: 0.75; z-index: 65;
  }
  62.5% {
    transform: translate(-50%, -50%) translateX(0px) translateZ(-300px) scale(0.48) rotateY(0deg);
    opacity: 0.6; z-index: 52;
  }
  75% {
    transform: translate(-50%, -50%) translateX(170px) translateZ(-220px) scale(0.6) rotateY(-4.5deg);
    opacity: 0.75; z-index: 65;
  }
  87.5% {
    transform: translate(-50%, -50%) translateX(350px) translateZ(-120px) scale(0.75) rotateY(-9deg);
    opacity: 0.9; z-index: 85;
  }
  100% {
    transform: translate(-50%, -50%) translateX(750px) translateZ(0px) scale(0.95) rotateY(-18deg);
    opacity: 1; z-index: 100;
  }
}

@media (max-width: 480px) {
  .carousel-container {
    perspective: 1200px;
  }
  
  .card-image {
    width: 120px;
    height: 180px;
  }
  
  .corridor-card {
    animation: corridorFlowMobile 16s linear infinite;
  }
  
  .fade-mask {
    width: 18%;
  }
}

@keyframes corridorFlowMobile {
  0% {
    transform: translate(-50%, -50%) translateX(-750px) translateZ(0px) scale(0.85) rotateY(18deg);
    opacity: 0; z-index: 100;
  }
  12.5% {
    transform: translate(-50%, -50%) translateX(-600px) translateZ(0px) scale(0.85) rotateY(15deg);
    opacity: 1; z-index: 100;
  }
  25% {
    transform: translate(-50%, -50%) translateX(-450px) translateZ(-30px) scale(0.78) rotateY(11deg);
    opacity: 0.98; z-index: 95;
  }
  37.5% {
    transform: translate(-50%, -50%) translateX(-280px) translateZ(-90px) scale(0.68) rotateY(7deg);
    opacity: 0.9; z-index: 85;
  }
  50% {
    transform: translate(-50%, -50%) translateX(-130px) translateZ(-170px) scale(0.55) rotateY(3.5deg);
    opacity: 0.75; z-index: 65;
  }
  62.5% {
    transform: translate(-50%, -50%) translateX(0px) translateZ(-230px) scale(0.45) rotateY(0deg);
    opacity: 0.6; z-index: 52;
  }
  75% {
    transform: translate(-50%, -50%) translateX(130px) translateZ(-170px) scale(0.55) rotateY(-3.5deg);
    opacity: 0.75; z-index: 65;
  }
  87.5% {
    transform: translate(-50%, -50%) translateX(280px) translateZ(-90px) scale(0.68) rotateY(-7deg);
    opacity: 0.9; z-index: 85;
  }
  100% {
    transform: translate(-50%, -50%) translateX(600px) translateZ(0px) scale(0.85) rotateY(-15deg);
    opacity: 1; z-index: 100;
  }
}
</style>
