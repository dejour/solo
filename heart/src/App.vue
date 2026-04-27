<template>
  <div class="app-container">
    <div class="tweet-card">
      <div class="tweet-content">
        <p>这是一个示例推文，点击下方的点赞按钮查看动效！✨</p>
      </div>
      <div class="tweet-actions">
        <LikeButton 
          :initial-liked="false" 
          :initial-count="128"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import LikeButton from './components/LikeButton.vue'
</script>

<style scoped>
.app-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.tweet-card {
  background-color: #1e2732;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 400px;
}

.tweet-content {
  margin-bottom: 20px;
}

.tweet-content p {
  color: #e7e9ea;
  font-size: 18px;
  line-height: 1.5;
}

.tweet-actions {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
