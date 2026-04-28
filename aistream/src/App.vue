<template>
  <div class="app-container">
    <header class="app-header">
      <h1>AI Chat - 流式Markdown演示</h1>
    </header>
    <Chat />
  </div>
</template>

<script setup>
import Chat from './components/Chat.vue'
</script>

<style scoped>
.app-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}
</style>
