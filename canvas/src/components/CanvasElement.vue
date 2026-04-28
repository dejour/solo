<template>
  <div 
    ref="elementRef"
    class="canvas-element"
    :class="{ 'element-selected': isSelected }"
    :style="elementStyle"
    @mousedown="onElementMouseDown"
    @dblclick="onElementDoubleClick"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <!-- 元素内容 -->
    <div class="element-content" :class="`element-${element.type}`">
      <template v-if="element.type === 'text'">
        <textarea
          v-if="isEditing"
          ref="textInputRef"
          v-model="tempTextContent"
          class="text-input"
          :style="textInputStyle"
          @blur="onTextEditBlur"
          @keydown="onTextEditKeyDown"
          @mousedown.stop
        ></textarea>
        <div v-else class="text-content">{{ element.content || '双击编辑文本' }}</div>
      </template>
      
      <template v-else-if="element.type === 'rectangle'">
        <div class="rectangle-shape"></div>
      </template>
      
      <template v-else-if="element.type === 'circle'">
        <div class="circle-shape"></div>
      </template>
      
      <template v-else-if="element.type === 'triangle'">
        <div class="triangle-shape"></div>
      </template>
    </div>
    
    <!-- 选中状态的控制手柄 -->
    <div v-if="isSelected" class="element-controls">
      <!-- 八个缩放点 -->
      <div 
        v-for="handle in resizeHandles" 
        :key="handle.position"
        class="resize-handle"
        :class="`handle-${handle.position}`"
        @mousedown.stop="onResizeMouseDown($event, handle)"
      ></div>
      
      <!-- 旋转手柄 -->
      <div class="rotate-container">
        <div class="rotate-line"></div>
        <div 
          class="rotate-handle"
          @mousedown.stop="onRotateMouseDown"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="5" stroke="#3498db" stroke-width="2"/>
            <path d="M8 4L6 2L4 4M4 8L6 10L8 8" stroke="#3498db" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, watch, nextTick } from 'vue'

const props = defineProps({
  element: {
    type: Object,
    required: true
  },
  isSelected: {
    type: Boolean,
    default: false
  },
  selectedElements: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['select', 'update', 'update-multiple', 'update-text', 'delete'])

const elementRef = ref(null)
const textInputRef = ref(null)

// 状态
const isEditing = ref(false)
const tempTextContent = ref('')
const isMouseOver = ref(false)

// 拖动相关
const isDragging = ref(false)
const dragStart = reactive({ x: 0, y: 0 })
const elementStart = reactive({ x: 0, y: 0 })
const selectedElementsStart = ref({})  // 记录所有选中元素的初始位置

// 缩放相关
const isResizing = ref(false)
const currentResizeHandle = ref(null)
const resizeStart = reactive({ x: 0, y: 0 })
const resizeElementStart = reactive({ x: 0, y: 0, width: 0, height: 0 })

// 旋转相关
const isRotating = ref(false)
const rotateStart = reactive({ x: 0, y: 0 })
const rotationStart = ref(0)

// 缩放点定义
const resizeHandles = [
  { position: 'top-left', cursor: 'nw-resize', scaleX: -1, scaleY: -1 },
  { position: 'top-center', cursor: 'n-resize', scaleX: 0, scaleY: -1 },
  { position: 'top-right', cursor: 'ne-resize', scaleX: 1, scaleY: -1 },
  { position: 'middle-right', cursor: 'e-resize', scaleX: 1, scaleY: 0 },
  { position: 'bottom-right', cursor: 'se-resize', scaleX: 1, scaleY: 1 },
  { position: 'bottom-center', cursor: 's-resize', scaleX: 0, scaleY: 1 },
  { position: 'bottom-left', cursor: 'sw-resize', scaleX: -1, scaleY: 1 },
  { position: 'middle-left', cursor: 'w-resize', scaleX: -1, scaleY: 0 }
]

const elementStyle = computed(() => ({
  left: `${props.element.x}px`,
  top: `${props.element.y}px`,
  width: `${props.element.width}px`,
  height: `${props.element.height}px`,
  transform: `rotate(${props.element.rotation}deg)`,
  transformOrigin: 'center center'
}))

const textInputStyle = computed(() => ({
  width: '100%',
  height: '100%',
  fontSize: '16px'
}))

// 监听编辑状态
watch(isEditing, async (newValue) => {
  if (newValue && textInputRef.value) {
    await nextTick()
    textInputRef.value.focus()
    textInputRef.value.select()
  }
})

const onMouseEnter = () => {
  isMouseOver.value = true
}

const onMouseLeave = () => {
  isMouseOver.value = false
}

const onElementMouseDown = (e) => {
  // 如果是缩放或旋转手柄，不处理
  if (e.target.closest('.resize-handle') || e.target.closest('.rotate-handle')) {
    return
  }
  
  // 如果是文本编辑状态，不处理
  if (isEditing.value) {
    return
  }
  
  // 发出选择事件
  // 如果按住Shift键，添加到选中列表；否则替换选中列表
  // 但如果当前元素已经被选中，且有多个选中元素，不清除选择
  const addToSelection = e.shiftKey || (props.isSelected && props.selectedElements.length > 1)
  emit('select', { 
    elementId: props.element.id, 
    addToSelection 
  })
  
  // 开始拖动
  isDragging.value = true
  dragStart.x = e.clientX
  dragStart.y = e.clientY
  elementStart.x = props.element.x
  elementStart.y = props.element.y
  
  // 记录所有选中元素的初始位置
  selectedElementsStart.value = {}
  props.selectedElements.forEach(el => {
    selectedElementsStart.value[el.id] = {
      x: el.x,
      y: el.y
    }
  })
  
  // 添加全局事件监听
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

const onElementDoubleClick = (e) => {
  // 只有文本元素支持双击编辑
  if (props.element.type === 'text') {
    isEditing.value = true
    tempTextContent.value = props.element.content || '双击编辑文本'
  }
}

const onTextEditBlur = () => {
  finishTextEdit()
}

const onTextEditKeyDown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    finishTextEdit()
  }
  if (e.key === 'Escape') {
    isEditing.value = false
  }
}

const finishTextEdit = () => {
  if (isEditing.value) {
    emit('update-text', {
      id: props.element.id,
      content: tempTextContent.value
    })
    isEditing.value = false
  }
}

// 拖动处理
const onMouseMove = (e) => {
  if (isDragging.value) {
    const deltaX = e.clientX - dragStart.x
    const deltaY = e.clientY - dragStart.y
    
    // 如果有多个选中元素，使用update-multiple事件一起移动
    if (props.selectedElements.length > 1) {
      // 计算所有选中元素的新位置
      const elementsUpdates = []
      props.selectedElements.forEach(el => {
        const startPos = selectedElementsStart.value[el.id]
        if (startPos) {
          elementsUpdates.push({
            id: el.id,
            x: startPos.x + deltaX,
            y: startPos.y + deltaY
          })
        }
      })
      emit('update-multiple', {
        elementsUpdates
      })
    } else {
      // 只有一个选中元素，单独移动
      emit('update', {
        id: props.element.id,
        x: elementStart.x + deltaX,
        y: elementStart.y + deltaY
      })
    }
  }
  else if (isResizing.value && currentResizeHandle.value) {
    handleResize(e)
  }
  else if (isRotating.value) {
    handleRotate(e)
  }
}

const onMouseUp = () => {
  isDragging.value = false
  isResizing.value = false
  isRotating.value = false
  currentResizeHandle.value = null
  
  // 移除全局事件监听
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
}

// 缩放处理
const onResizeMouseDown = (e, handle) => {
  isResizing.value = true
  currentResizeHandle.value = handle
  resizeStart.x = e.clientX
  resizeStart.y = e.clientY
  resizeElementStart.x = props.element.x
  resizeElementStart.y = props.element.y
  resizeElementStart.width = props.element.width
  resizeElementStart.height = props.element.height
  
  // 添加全局事件监听
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
  
  e.stopPropagation()
}

const handleResize = (e) => {
  const handle = currentResizeHandle.value
  if (!handle) return
  
  const deltaX = e.clientX - resizeStart.x
  const deltaY = e.clientY - resizeStart.y
  
  let newX = resizeElementStart.x
  let newY = resizeElementStart.y
  let newWidth = resizeElementStart.width
  let newHeight = resizeElementStart.height
  
  // 处理X轴方向
  if (handle.scaleX !== 0) {
    if (handle.scaleX > 0) {
      // 右侧缩放
      newWidth = Math.max(20, resizeElementStart.width + deltaX)
    } else {
      // 左侧缩放
      const newWidthCalc = Math.max(20, resizeElementStart.width - deltaX)
      if (newWidthCalc !== newWidth) {
        newX = resizeElementStart.x + (resizeElementStart.width - newWidthCalc)
        newWidth = newWidthCalc
      }
    }
  }
  
  // 处理Y轴方向
  if (handle.scaleY !== 0) {
    if (handle.scaleY > 0) {
      // 底部缩放
      newHeight = Math.max(20, resizeElementStart.height + deltaY)
    } else {
      // 顶部缩放
      const newHeightCalc = Math.max(20, resizeElementStart.height - deltaY)
      if (newHeightCalc !== newHeight) {
        newY = resizeElementStart.y + (resizeElementStart.height - newHeightCalc)
        newHeight = newHeightCalc
      }
    }
  }
  
  emit('update', {
    id: props.element.id,
    x: newX,
    y: newY,
    width: newWidth,
    height: newHeight
  })
}

// 旋转处理
const onRotateMouseDown = (e) => {
  isRotating.value = true
  rotateStart.x = e.clientX
  rotateStart.y = e.clientY
  rotationStart.value = props.element.rotation
  
  // 添加全局事件监听
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
  
  e.stopPropagation()
}

const handleRotate = (e) => {
  if (!elementRef.value) return
  
  const rect = elementRef.value.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  
  const angleStart = Math.atan2(rotateStart.y - centerY, rotateStart.x - centerX)
  const angleCurrent = Math.atan2(e.clientY - centerY, e.clientX - centerX)
  
  let deltaAngle = (angleCurrent - angleStart) * (180 / Math.PI)
  
  emit('update', {
    id: props.element.id,
    rotation: rotationStart.value + deltaAngle
  })
}
</script>

<style scoped>
.canvas-element {
  position: absolute;
  cursor: move;
  user-select: none;
  box-sizing: border-box;
}

.element-selected {
  z-index: 100;
}

.element-content {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 矩形 */
.element-rectangle .rectangle-shape {
  width: 100%;
  height: 100%;
  background-color: #3498db;
  border-radius: 4px;
}

/* 圆形 */
.element-circle .circle-shape {
  width: 100%;
  height: 100%;
  background-color: #e74c3c;
  border-radius: 50%;
}

/* 三角形 */
.element-triangle .triangle-shape {
  width: 0;
  height: 0;
  border-left: 50px solid transparent;
  border-right: 50px solid transparent;
  border-bottom: 80px solid #2ecc71;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  /* 响应式三角形 */
  border-left-width: calc(50% - 0px);
  border-right-width: calc(50% - 0px);
  border-bottom-width: 100%;
}

/* 文本 */
.element-text .text-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #2c3e50;
  text-align: center;
  padding: 8px;
  word-break: break-word;
  background-color: rgba(243, 156, 18, 0.1);
  border: 1px dashed #f39c12;
  border-radius: 4px;
}

.text-input {
  border: 2px solid #3498db;
  background-color: white;
  padding: 8px;
  font-family: inherit;
  resize: none;
  outline: none;
  border-radius: 4px;
  box-sizing: border-box;
}

/* 选中状态的边框 */
.element-selected .element-content::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border: 2px solid #3498db;
  border-radius: 2px;
  pointer-events: none;
}

/* 控制手柄容器 */
.element-controls {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

/* 缩放点 */
.resize-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: white;
  border: 2px solid #3498db;
  border-radius: 50%;
  pointer-events: auto;
  z-index: 101;
}

.handle-top-left {
  top: -4px;
  left: -4px;
  cursor: nw-resize;
}

.handle-top-center {
  top: -4px;
  left: 50%;
  transform: translateX(-50%);
  cursor: n-resize;
}

.handle-top-right {
  top: -4px;
  right: -4px;
  cursor: ne-resize;
}

.handle-middle-right {
  top: 50%;
  right: -4px;
  transform: translateY(-50%);
  cursor: e-resize;
}

.handle-bottom-right {
  bottom: -4px;
  right: -4px;
  cursor: se-resize;
}

.handle-bottom-center {
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  cursor: s-resize;
}

.handle-bottom-left {
  bottom: -4px;
  left: -4px;
  cursor: sw-resize;
}

.handle-middle-left {
  top: 50%;
  left: -4px;
  transform: translateY(-50%);
  cursor: w-resize;
}

/* 旋转手柄 */
.rotate-container {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: auto;
  z-index: 101;
}

.rotate-line {
  width: 2px;
  height: 20px;
  background-color: #3498db;
}

.rotate-handle {
  width: 16px;
  height: 16px;
  background-color: white;
  border: 2px solid #3498db;
  border-radius: 50%;
  cursor: grab;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rotate-handle:active {
  cursor: grabbing;
}

/* 悬停状态 */
.canvas-element:hover:not(.element-selected) .element-content::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed rgba(52, 152, 219, 0.5);
  border-radius: 2px;
  pointer-events: none;
}
</style>
