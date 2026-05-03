<template>
  <div class="wrap-clamp" ref="containerRef">
    <div
      v-if="!isExpanded"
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
    
    <div class="wrap-clamp__visible" :class="{ 'wrap-clamp__visible--expanded': isExpanded }">
      <template v-if="isExpanded">
        <span
          v-for="(tag, index) in tags"
          :key="index"
          class="wrap-clamp__tag"
          :style="getTagStyle(tag)"
        >
          {{ tag.label }}
        </span>
      </template>
      <template v-else>
        <span
          v-for="(tag, index) in visibleTags"
          :key="index"
          class="wrap-clamp__tag"
          :style="getTagStyle(tag)"
        >
          {{ tag.label }}
        </span>
        
        <button
          v-if="hiddenCount > 0"
          class="wrap-clamp__more"
          :title="hiddenTagsTitle"
          @click="toggleExpand"
        >
          +{{ hiddenCount }}
        </button>
      </template>
    </div>
    
    <button
      v-if="isExpanded && expandable"
      class="wrap-clamp__toggle"
      @click="toggleExpand"
    >
      收起
    </button>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  tags: {
    type: Array,
    default: () => []
  },
  maxLines: {
    type: Number,
    default: 2
  },
  expandable: {
    type: Boolean,
    default: true
  }
})

const containerRef = ref(null)
const measureRef = ref(null)
const visibleTags = ref([])
const hiddenCount = ref(0)
const hiddenTagsTitle = ref('')
const isExpanded = ref(false)
const resizeObserver = ref(null)

const getTagStyle = (tag) => {
  if (tag.color) {
    return {
      backgroundColor: tag.color.bg || '#e5e7eb',
      color: tag.color.text || '#374151'
    }
  }
  return {}
}

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

const calculateWrapTruncation = async () => {
  if (isExpanded.value) return
  
  await nextTick()
  
  if (!containerRef.value || !measureRef.value || props.tags.length === 0) {
    visibleTags.value = props.tags
    hiddenCount.value = 0
    return
  }

  const containerWidth = containerRef.value.clientWidth
  const tagElements = measureRef.value.querySelectorAll('.wrap-clamp__tag')
  
  if (tagElements.length === 0) {
    visibleTags.value = props.tags
    hiddenCount.value = 0
    return
  }

  const moreTemp = document.createElement('span')
  moreTemp.className = 'wrap-clamp__more'
  moreTemp.textContent = '+99'
  measureRef.value.appendChild(moreTemp)
  const moreWidth = moreTemp.offsetWidth
  measureRef.value.removeChild(moreTemp)

  let currentLine = 1
  let currentLineWidth = 0
  let visibleTagIndices = []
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
      if (currentLine >= props.maxLines) {
        break
      }
      
      currentLine++
      
      if (currentLine > props.maxLines) {
        break
      }
      
      if (tagWidth + (remainingTags > 0 ? gap + moreWidth : 0) <= containerWidth) {
        visibleTagIndices.push(i)
        currentLineWidth = tagWidth
      } else {
        break
      }
    }
  }

  visibleTags.value = visibleTagIndices.map(index => props.tags[index])
  hiddenCount.value = props.tags.length - visibleTagIndices.length
  
  if (hiddenCount.value > 0) {
    const hiddenTags = props.tags.slice(visibleTagIndices.length)
    hiddenTagsTitle.value = hiddenTags.map(t => t.label).join(', ')
  } else {
    hiddenTagsTitle.value = ''
  }
}

const startObserving = () => {
  if (!containerRef.value) return
  
  resizeObserver.value = new ResizeObserver(() => {
    calculateWrapTruncation()
  })
  resizeObserver.value.observe(containerRef.value)
}

const stopObserving = () => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect()
    resizeObserver.value = null
  }
}

watch(() => props.tags, () => {
  calculateWrapTruncation()
}, { deep: true })

watch(() => props.maxLines, () => {
  calculateWrapTruncation()
})

watch(isExpanded, () => {
  if (!isExpanded.value) {
    calculateWrapTruncation()
  }
})

onMounted(() => {
  startObserving()
  calculateWrapTruncation()
})

onUnmounted(() => {
  stopObserving()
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
  top: 0;
  left: 0;
}

.wrap-clamp__visible {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.wrap-clamp__visible--expanded {
  flex-wrap: wrap;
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
  cursor: pointer;
  white-space: nowrap;
  border: none;
  transition: background-color 0.2s;
}

.wrap-clamp__more:hover {
  background-color: #bfdbfe;
}

.wrap-clamp__toggle {
  margin-top: 8px;
  padding: 4px 12px;
  font-size: 13px;
  color: #3b82f6;
  background: none;
  border: none;
  cursor: pointer;
}

.wrap-clamp__toggle:hover {
  text-decoration: underline;
}
</style>
