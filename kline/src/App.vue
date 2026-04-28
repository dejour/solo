<script setup>
import KLineChart from './components/KLineChart.vue'
</script>

<template>
  <div class="container">
    <h1 class="title">股票 K 线图</h1>
    <KLineChart />
  </div>
</template>

<style scoped>
.container {
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.title {
  margin-bottom: 20px;
  color: #fff;
  font-size: 24px;
}
</style>
