<script setup lang="ts">
import DatePicker from './components/DatePicker.vue'
import { ref } from 'vue'

const selectedDate = ref(new Date())
</script>

<template>
  <div class="app-container">
    <h1 class="title">iOS 3D 日期滚轮选择器</h1>
    <DatePicker v-model="selectedDate" />
  </div>
</template>

<style scoped>
.app-container {
  background: white;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.title {
  text-align: center;
  font-size: 24px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 24px;
}
</style>
