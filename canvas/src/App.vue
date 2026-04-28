<template>
  <div class="app">
    <MaterialBar @material-drag-start="onMaterialDragStart" />
    <Canvas 
      :elements="elements"
      :selected-elements="selectedElements"
      :is-dragging-material="isDraggingMaterial"
      :dragged-material-type="draggedMaterialType"
      @add-element="addElement"
      @select-element="selectElement"
      @select-multiple-elements="selectMultipleElements"
      @clear-selection="clearSelection"
      @update-element="updateElement"
      @delete-elements="deleteElements"
      @update-text-content="updateTextContent"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import MaterialBar from './components/MaterialBar.vue'
import Canvas from './components/Canvas.vue'

const elements = ref([])
const selectedElements = ref([])
const isDraggingMaterial = ref(false)
const draggedMaterialType = ref(null)
let elementIdCounter = 0

const onMaterialDragStart = (type) => {
  isDraggingMaterial.value = true
  draggedMaterialType.value = type
}

const addElement = ({ type, x, y, width, height }) => {
  const newElement = {
    id: elementIdCounter++,
    type,
    x,
    y,
    width: width || getDefaultSize(type).width,
    height: height || getDefaultSize(type).height,
    rotation: 0,
    content: type === 'text' ? '双击编辑文本' : '',
    isSelected: false
  }
  elements.value.push(newElement)
  isDraggingMaterial.value = false
  draggedMaterialType.value = null
}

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

const selectElement = (elementId, addToSelection = false) => {
  const element = elements.value.find(el => el.id === elementId)
  if (element) {
    if (!addToSelection) {
      clearSelection()
    }
    if (!element.isSelected) {
      element.isSelected = true
      selectedElements.value.push(element)
    }
  }
}

const selectMultipleElements = (elementIds) => {
  clearSelection()
  elementIds.forEach(id => {
    const element = elements.value.find(el => el.id === id)
    if (element) {
      element.isSelected = true
      selectedElements.value.push(element)
    }
  })
}

const clearSelection = () => {
  elements.value.forEach(el => {
    el.isSelected = false
  })
  selectedElements.value = []
}

const updateElement = ({ id, x, y, width, height, rotation }) => {
  const element = elements.value.find(el => el.id === id)
  if (element) {
    if (x !== undefined) element.x = x
    if (y !== undefined) element.y = y
    if (width !== undefined) element.width = width
    if (height !== undefined) element.height = height
    if (rotation !== undefined) element.rotation = rotation
  }
}

const updateTextContent = ({ id, content }) => {
  const element = elements.value.find(el => el.id === id)
  if (element) {
    element.content = content
  }
}

const deleteElements = (elementIds) => {
  elementIds.forEach(id => {
    const index = elements.value.findIndex(el => el.id === id)
    if (index !== -1) {
      elements.value.splice(index, 1)
    }
  })
  selectedElements.value = []
}

const handleKeyDown = (e) => {
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (selectedElements.value.length > 0) {
      const elementIds = selectedElements.value.map(el => el.id)
      deleteElements(elementIds)
    }
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.app {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
