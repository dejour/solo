<template>
  <div class="app-container">
    <div class="app-header">
      <h1>ECharts 元素周期表可视化</h1>
      <p>鼠标悬停在元素上查看详细信息</p>
    </div>
    <div class="chart-container">
      <PeriodicTableChart />
    </div>
  </div>
</template>

<script setup>
import PeriodicTableChart from './components/PeriodicTableChart.vue'
</script>

<style scoped>
/* 样式已在全局样式文件中定义 */
</style>
