<template>
  <div 
    ref="canvasRef"
    class="canvas"
    @dragover="onDragOver"
    @drop="onDrop"
    @mousedown="onCanvasMouseDown"
    @mousemove="onCanvasMouseMove"
    @mouseup="onCanvasMouseUp"
    @mouseleave="onCanvasMouseUp"
  >
    <div 
      v-if="isBoxSelecting"
      class="selection-box"
      :style="selectionBoxStyle"
    ></div>
    
    <CanvasElement
      v-for="element in elements"
      :key="element.id"
      :element="element"
      :is-selected="element.isSelected"
      :selected-elements="selectedElements"
      @select="onElementSelect"
      @update="onElementUpdate"
      @update-multiple="onUpdateMultipleElements"
      @update-text="onUpdateText"
      @delete="onDeleteElement"
    />
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import CanvasElement from './CanvasElement.vue'

const props = defineProps({
  elements: {
    type: Array,
    default: () => []
  },
  selectedElements: {
    type: Array,
    default: () => []
  },
  isDraggingMaterial: {
    type: Boolean,
    default: false
  },
  draggedMaterialType: {
    type: String,
    default: null
  }
})

const emit = defineEmits([
  'add-element',
  'select-element',
  'select-multiple-elements',
  'clear-selection',
  'update-element',
  'delete-elements',
  'update-text-content'
])

const canvasRef = ref(null)

// 框选相关
const isBoxSelecting = ref(false)
const selectionStart = reactive({ x: 0, y: 0 })
const selectionEnd = reactive({ x: 0, y: 0 })

const selectionBoxStyle = computed(() => {
  const left = Math.min(selectionStart.x, selectionEnd.x)
  const top = Math.min(selectionStart.y, selectionEnd.y)
  const width = Math.abs(selectionEnd.x - selectionStart.x)
  const height = Math.abs(selectionEnd.y - selectionStart.y)
  
  return {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`
  }
})

const getDefaultSize = (type) => {
  switch (type) {
    case 'rectangle':
      return { width: 100, height: 80 }
    case 'circle':
      return { width: 80, height: 80 }
    case 'triangle':
      return { width: 100, height: 80 }
    case 'text':
      return { width: 150, height: 40 }
    default:
      return { width: 100, height: 80 }
  }
}

const onDragOver = (e) => {
  e.preventDefault()
  e.dataTransfer.dropEffect = 'copy'
}

const onDrop = (e) => {
  e.preventDefault()
  const materialType = e.dataTransfer.getData('materialType')
  if (materialType && canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const size = getDefaultSize(materialType)
    
    emit('add-element', {
      type: materialType,
      x: x - size.width / 2,
      y: y - size.height / 2,
      width: size.width,
      height: size.height
    })
  }
}

const onCanvasMouseDown = (e) => {
  // 检查是否点击在元素上，如果是，不处理画布点击
  if (e.target.closest('.canvas-element')) {
    return
  }
  
  const rect = canvasRef.value.getBoundingClientRect()
  const startX = e.clientX - rect.left
  const startY = e.clientY - rect.top
  
  // 如果是点击了Shift键，则开始框选
  if (e.shiftKey) {
    isBoxSelecting.value = true
    selectionStart.x = startX
    selectionStart.y = startY
    selectionEnd.x = startX
    selectionEnd.y = startY
  } else {
    // 清除选择
    emit('clear-selection')
  }
}

const onCanvasMouseMove = (e) => {
  if (!isBoxSelecting.value) return
  
  const rect = canvasRef.value.getBoundingClientRect()
  selectionEnd.x = e.clientX - rect.left
  selectionEnd.y = e.clientY - rect.top
}

const onCanvasMouseUp = () => {
  if (isBoxSelecting.value) {
    // 计算选择区域
    const minX = Math.min(selectionStart.x, selectionEnd.x)
    const maxX = Math.max(selectionStart.x, selectionEnd.x)
    const minY = Math.min(selectionStart.y, selectionEnd.y)
    const maxY = Math.max(selectionStart.y, selectionEnd.y)
    
    // 找出所有在选择区域内的元素
    const selectedElementIds = props.elements.filter(element => {
      // 简单的碰撞检测
      const elementCenterX = element.x + element.width / 2
      const elementCenterY = element.y + element.height / 2
      
      return elementCenterX >= minX && elementCenterX <= maxX &&
             elementCenterY >= minY && elementCenterY <= maxY
    }).map(el => el.id)
    
    if (selectedElementIds.length > 0) {
      emit('select-multiple-elements', selectedElementIds)
    }
    
    isBoxSelecting.value = false
  }
}

const onElementSelect = ({ elementId, addToSelection }) => {
  emit('select-element', elementId, addToSelection)
}

const onElementUpdate = ({ id, x, y, width, height, rotation }) => {
  emit('update-element', { id, x, y, width, height, rotation })
}

const onUpdateMultipleElements = ({ deltaX, deltaY }) => {
  // 遍历所有选中的元素，更新它们的位置
  props.selectedElements.forEach(element => {
    emit('update-element', {
      id: element.id,
      x: element.x + deltaX,
      y: element.y + deltaY
    })
  })
}

const onUpdateText = ({ id, content }) => {
  emit('update-text-content', { id, content })
}

const onDeleteElement = (elementId) => {
  emit('delete-elements', [elementId])
}
</script>

<style scoped>
.canvas {
  flex: 1;
  position: relative;
  background-color: #ecf0f1;
  background-image: 
    linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
  background-size: 20px 20px;
  overflow: hidden;
  user-select: none;
}

.selection-box {
  position: absolute;
  border: 1px dashed #3498db;
  background-color: rgba(52, 152, 219, 0.1);
  pointer-events: none;
  z-index: 999;
}
</style>
