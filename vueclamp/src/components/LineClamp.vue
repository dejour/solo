<template>
  <div class="line-clamp" ref="containerRef">
    <div
      ref="contentRef"
      class="line-clamp__content"
      :class="{ 'line-clamp__content--expanded': isExpanded }"
      :style="isExpanded ? '' : clampStyle"
    >
      {{ text }}
    </div>
    <div
      v-if="!isExpanded && isMeasured"
      ref="measureRef"
      class="line-clamp__measure"
      :style="measureStyle"
    >
      {{ text }}
    </div>
    <button
      v-if="showToggle && isTruncated"
      class="line-clamp__toggle"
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
  text: {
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
  lineHeight: {
    type: Number,
    default: 1.6
  }
})

const containerRef = ref(null)
const contentRef = ref(null)
const measureRef = ref(null)
const isExpanded = ref(false)
const isTruncated = ref(false)
const isMeasured = ref(false)

const showToggle = computed(() => props.expandable)

const clampStyle = computed(() => ({
  overflow: 'hidden',
  display: '-webkit-box',
  '-webkit-line-clamp': props.lines,
  '-webkit-box-orient': 'vertical',
  textOverflow: 'ellipsis'
}))

const measureStyle = computed(() => ({
  position: 'absolute',
  visibility: 'hidden',
  pointerEvents: 'none',
  whiteSpace: 'normal',
  overflow: 'visible',
  display: 'block',
  height: 'auto',
  maxHeight: 'none'
}))

const calculateTruncation = async () => {
  await nextTick()
  
  if (!contentRef.value || !measureRef.value) {
    isMeasured.value = false
    return
  }

  const contentHeight = contentRef.value.clientHeight
  const measureHeight = measureRef.value.clientHeight
  
  const lineHeightValue = parseFloat(getComputedStyle(contentRef.value).lineHeight) || 16
  const maxAllowedHeight = lineHeightValue * props.lines

  isTruncated.value = measureHeight > maxAllowedHeight
  isMeasured.value = true
}

const toggle = () => {
  isExpanded.value = !isExpanded.value
}

useResizeObserver(containerRef, () => {
  calculateTruncation()
})

watch(() => props.text, () => {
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
.line-clamp {
  position: relative;
}

.line-clamp__content {
  word-break: break-word;
  overflow-wrap: break-word;
}

.line-clamp__content--expanded {
  display: block !important;
  -webkit-line-clamp: unset !important;
  overflow: visible !important;
}

.line-clamp__measure {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.line-clamp__toggle {
  margin-top: 8px;
  padding: 4px 12px;
  font-size: 14px;
  color: #3b82f6;
  background: none;
  border: none;
  cursor: pointer;
}

.line-clamp__toggle:hover {
  text-decoration: underline;
}
</style>
