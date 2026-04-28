<template>
  <div class="app-container">
    <ReimbursementForm />
  </div>
</template>

<script setup>
import ReimbursementForm from './components/ReimbursementForm.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f5f7fa;
}

.app-container {
  min-height: 100vh;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.el-image-viewer {
  z-index: 9999 !important;
}

.el-image-viewer__wrapper {
  z-index: 9999 !important;
}

.el-image-viewer__mask {
  z-index: 9998 !important;
}

.el-image-viewer__canvas {
  z-index: 9999 !important;
}
</style>
