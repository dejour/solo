<template>
  <div class="app">
    <h1 class="title">中国象棋</h1>
    <ChessBoard :cellSize="60" />
  </div>
</template>

<script setup>
import ChessBoard from './components/ChessBoard.vue'
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.title {
  font-family: KaiTi, STKaiti, SimKai, serif;
  font-size: 36px;
  color: #5c3c1e;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  margin: 0;
  letter-spacing: 8px;
}
</style>