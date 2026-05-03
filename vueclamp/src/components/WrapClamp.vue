<template>
  <div class="wrap-clamp" ref="containerRef">
    <div
      ref="measureRef"
      class="wrap-clamp__measure"
    >
      <span
        v-for="(tag, index) in tags"
        :key="index"
        class="wrap-clamp__tag"
        :style="getTagStyle(tag)"
      >
        {{ tag.label }}
      </span>
    </div>
    
    <div class="wrap-clamp__visible" ref="visibleRef">
      <span
        v-for="(tag, index) in visibleTags"
        :key="index"
        class="wrap-clamp__tag"
        :style="getTagStyle(tag)"
      >
        {{ tag.label }}
      </span>
      
      <span
        v-if="hiddenCount > 0"
        class="wrap-clamp__more"
        :title="hiddenTagsTitle"
      >
        +{{ hiddenCount }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useResizeObserver } from '@/composables/useResizeObserver'

const props = defineProps({
  tags: {
    type: Array,
    default: () => []
  },
  maxLines: {
    type: Number,
    default: 2
  },
  moreText: {
    type: String,
    default: ''
  }
})

const containerRef = ref(null)
const measureRef = ref(null)
const visibleRef = ref(null)
const visibleTags = ref([])
const hiddenCount = ref(0)
const hiddenTagsTitle = ref('')

const getTagStyle = (tag) => {
  if (tag.color) {
    return {
      backgroundColor: tag.color.bg || '#e5e7eb',
      color: tag.color.text || '#374151'
    }
  }
  return {}
}

const getElementHeight = (element) => {
  if (!element) return 0
  return element.offsetHeight
}

const getLineHeight = (element) => {
  const style = getComputedStyle(element)
  const lineHeight = parseFloat(style.lineHeight)
  if (!isNaN(lineHeight)) return lineHeight
  const fontSize = parseFloat(style.fontSize) || 14
  return fontSize * 1.5
}

const calculateWrapTruncation = async () => {
  await nextTick()
  
  if (!containerRef.value || !measureRef.value) {
    visibleTags.value = props.tags
    hiddenCount.value = 0
    return
  }

  const containerWidth = containerRef.value.clientWidth
  const maxLines = props.maxLines
  
  const tagElements = measureRef.value.querySelectorAll('.wrap-clamp__tag')
  if (tagElements.length === 0) {
    visibleTags.value = props.tags
    hiddenCount.value = 0
    return
  }

  const moreElement = document.createElement('span')
  moreElement.className = 'wrap-clamp__more'
  moreElement.textContent = '+99'
  measureRef.value.appendChild(moreElement)
  const moreWidth = moreElement.offsetWidth
  measureRef.value.removeChild(moreElement)

  let currentLine = 1
  let currentLineWidth = 0
  let visibleTagIndices = []
  let shouldShowMore = false

  const gap = 8

  for (let i = 0; i < props.tags.length; i++) {
    const tagWidth = tagElements[i].offsetWidth
    const isFirstInLine = visibleTagIndices.length === 0 || currentLineWidth === 0
    
    let requiredWidth = isFirstInLine ? tagWidth : currentLineWidth + gap + tagWidth
    
    const remainingTags = props.tags.length - i - 1
    if (remainingTags > 0) {
      requiredWidth += gap + moreWidth
    }

    if (requiredWidth <= containerWidth) {
      visibleTagIndices.push(i)
      currentLineWidth = isFirstInLine ? tagWidth : currentLineWidth + gap + tagWidth
    } else {
      if (currentLine >= maxLines) {
        shouldShowMore = true
        break
      }
      
      currentLine++
      
      if (currentLine > maxLines) {
        shouldShowMore = true
        break
      }
      
      if (tagWidth + (remainingTags > 0 ? gap + moreWidth : 0) <= containerWidth) {
        visibleTagIndices.push(i)
        currentLineWidth = tagWidth
      } else {
        shouldShowMore = true
        break
      }
    }
  }

  visibleTags.value = visibleTagIndices.map(index => props.tags[index])
  hiddenCount.value = props.tags.length - visibleTagIndices.length
  
  if (hiddenCount.value > 0) {
    const hiddenTags = props.tags.slice(visibleTagIndices.length)
    hiddenTagsTitle.value = hiddenTags.map(t => t.label).join(', ')
  }
}

useResizeObserver(containerRef, () => {
  calculateWrapTruncation()
})

watch(() => props.tags, () => {
  calculateWrapTruncation()
}, { deep: true })

watch(() => props.maxLines, () => {
  calculateWrapTruncation()
})

onMounted(() => {
  calculateWrapTruncation()
})
</script>

<style scoped>
.wrap-clamp {
  position: relative;
  width: 100%;
}

.wrap-clamp__measure {
  position: absolute;
  visibility: hidden;
  pointer-events: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
}

.wrap-clamp__visible {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.wrap-clamp__tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  font-size: 13px;
  line-height: 1.4;
  border-radius: 4px;
  background-color: #e5e7eb;
  color: #374151;
  white-space: nowrap;
}

.wrap-clamp__more {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  font-size: 13px;
  line-height: 1.4;
  border-radius: 4px;
  background-color: #dbeafe;
  color: #1d4ed8;
  cursor: help;
  white-space: nowrap;
}
</style>
