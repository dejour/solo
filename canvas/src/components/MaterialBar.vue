<template>
  <div class="material-bar">
    <div class="material-title">素材栏</div>
    <div class="materials">
      <div 
        v-for="material in materials" 
        :key="material.type"
        class="material-item"
        draggable="true"
        @dragstart="(e) => onDragStart(e, material.type)"
        @dragend="onDragEnd"
      >
        <div class="material-icon" :class="`material-${material.type}`">
          <component :is="material.icon" />
        </div>
        <div class="material-label">{{ material.label }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { h } from 'vue'

const emit = defineEmits(['material-drag-start', 'material-drag-end'])

const materials = [
  {
    type: 'rectangle',
    label: '矩形',
    icon: () => h('div', { class: 'rectangle-icon' })
  },
  {
    type: 'circle',
    label: '圆形',
    icon: () => h('div', { class: 'circle-icon' })
  },
  {
    type: 'triangle',
    label: '三角形',
    icon: () => h('div', { class: 'triangle-icon' })
  },
  {
    type: 'text',
    label: '文本',
    icon: () => h('div', { class: 'text-icon' }, 'T')
  }
]

const onDragStart = (e, type) => {
  e.dataTransfer.setData('materialType', type)
  e.dataTransfer.effectAllowed = 'copy'
  emit('material-drag-start', type)
}

const onDragEnd = () => {
  emit('material-drag-end')
}
</script>

<style scoped>
.material-bar {
  background-color: #2c3e50;
  color: white;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.material-title {
  font-size: 18px;
  font-weight: bold;
  margin-right: 30px;
  padding-right: 20px;
  border-right: 1px solid #34495e;
}

.materials {
  display: flex;
  gap: 20px;
}

.material-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: grab;
  padding: 10px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.material-item:hover {
  background-color: #34495e;
}

.material-item:active {
  cursor: grabbing;
}

.material-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 5px;
}

.rectangle-icon {
  width: 30px;
  height: 24px;
  background-color: #3498db;
  border-radius: 2px;
}

.circle-icon {
  width: 28px;
  height: 28px;
  background-color: #e74c3c;
  border-radius: 50%;
}

.triangle-icon {
  width: 0;
  height: 0;
  border-left: 15px solid transparent;
  border-right: 15px solid transparent;
  border-bottom: 26px solid #2ecc71;
}

.text-icon {
  font-size: 24px;
  font-weight: bold;
  color: #f39c12;
}

.material-label {
  font-size: 12px;
  color: #bdc3c7;
}
</style>
