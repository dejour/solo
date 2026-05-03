<template>
  <div class="rich-line-clamp" ref="containerRef">
    <div
      ref="measureRef"
      class="rich-line-clamp__measure"
      v-html="html"
    ></div>
    
    <div
      v-if="!isExpanded"
      ref="contentRef"
      class="rich-line-clamp__content"
      :style="clampStyle"
      v-html="html"
    ></div>
    
    <div
      v-if="isExpanded"
      class="rich-line-clamp__content rich-line-clamp__content--expanded"
      v-html="html"
    ></div>
    
    <button
      v-if="showToggle && isTruncated"
      class="rich-line-clamp__toggle"
      @click="toggle"
    >
      {{ isExpanded ? collapseText : expandText }}
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useResizeObserver } from '@/composables/useResizeObserver'

const props = defineProps({
  html: {
    type: String,
    default: ''
  },
  lines: {
    type: Number,
    default: 3
  },
  expandable: {
    type: Boolean,
    default: true
  },
  expandText: {
    type: String,
    default: '展开'
  },
  collapseText: {
    type: String,
    default: '收起'
  },
  ellipsis: {
    type: String,
    default: '...'
  }
})

const containerRef = ref(null)
const measureRef = ref(null)
const contentRef = ref(null)
const isExpanded = ref(false)
const isTruncated = ref(false)
const isMeasuring = ref(true)

const showToggle = computed(() => props.expandable)

const clampStyle = computed(() => ({
  overflow: 'hidden',
  display: '-webkit-box',
  '-webkit-line-clamp': props.lines,
  '-webkit-box-orient': 'vertical'
}))

const calculateTruncation = async () => {
  isMeasuring.value = true
  await nextTick()
  
  if (!measureRef.value || !containerRef.value) {
    isTruncated.value = false
    isMeasuring.value = false
    return
  }

  const style = getComputedStyle(measureRef.value)
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
  const maxHeight = lineHeight * props.lines
  const fullHeight = measureRef.value.offsetHeight

  isTruncated.value = fullHeight > maxHeight
  isMeasuring.value = false
}

const toggle = () => {
  isExpanded.value = !isExpanded.value
}

useResizeObserver(containerRef, () => {
  calculateTruncation()
})

watch(() => props.html, () => {
  calculateTruncation()
})

watch(() => props.lines, () => {
  calculateTruncation()
})

onMounted(() => {
  calculateTruncation()
})
</script>

<style scoped>
.rich-line-clamp {
  position: relative;
}

.rich-line-clamp__measure {
  position: absolute;
  visibility: hidden;
  pointer-events: none;
  width: 100%;
  height: auto;
  max-height: none;
  overflow: visible;
}

.rich-line-clamp__content {
  word-break: break-word;
  overflow-wrap: break-word;
}

.rich-line-clamp__content--expanded {
  display: block !important;
  -webkit-line-clamp: unset !important;
  overflow: visible !important;
}

.rich-line-clamp__ellipsis-placeholder {
  display: none;
}

.rich-line-clamp__toggle {
  margin-top: 8px;
  padding: 4px 12px;
  font-size: 14px;
  color: #3b82f6;
  background: none;
  border: none;
  cursor: pointer;
}

.rich-line-clamp__toggle:hover {
  text-decoration: underline;
}

.rich-line-clamp :deep(strong) {
  font-weight: bold;
}

.rich-line-clamp :deep(em) {
  font-style: italic;
}

.rich-line-clamp :deep(a) {
  color: #3b82f6;
  text-decoration: underline;
}
</style>
