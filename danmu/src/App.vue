<template>
  <div class="app-container">
    <h1>傅里叶绘图动画</h1>
    <p class="description">
      增加圆的数量，可以看到绘制的轨迹越来越接近目标形状（蝴蝶形）
    </p>
    <FourierDrawing />
  </div>
</template>

<script setup>
import FourierDrawing from './components/FourierDrawing.vue'
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 20px;
}

h1 {
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 10px;
  text-shadow: 0 2px 10px rgba(102, 126, 234, 0.3);
}

.description {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 30px;
  text-align: center;
  max-width: 600px;
}
</style>
