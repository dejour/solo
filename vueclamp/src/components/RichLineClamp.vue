<template>
  <div class="rich-line-clamp" ref="containerRef">
    <div
      ref="fullContentRef"
      class="rich-line-clamp__full-content"
      :class="{ 'rich-line-clamp__full-content--visible': isExpanded }"
      v-html="html"
    ></div>
    
    <div
      v-if="!isExpanded"
      ref="clampedContentRef"
      class="rich-line-clamp__clamped-content"
      v-html="clampedHtml"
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
const fullContentRef = ref(null)
const clampedContentRef = ref(null)
const isExpanded = ref(false)
const isTruncated = ref(false)
const clampedHtml = ref('')

const showToggle = computed(() => props.expandable)

const getMaxHeight = (element, lines) => {
  const style = getComputedStyle(element)
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
  return lineHeight * lines
}

const isTextNode = (node) => node.nodeType === Node.TEXT_NODE
const isElementNode = (node) => node.nodeType === Node.ELEMENT_NODE

const getTextNodes = (node) => {
  const textNodes = []
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null, false)
  
  let currentNode
  while (currentNode = walker.nextNode()) {
    if (currentNode.textContent.trim()) {
      textNodes.push(currentNode)
    }
  }
  return textNodes
}

const measureTextWidth = (text, container) => {
  const span = document.createElement('span')
  span.style.cssText = getComputedStyle(container).cssText
  span.style.position = 'absolute'
  span.style.visibility = 'hidden'
  span.style.whiteSpace = 'nowrap'
  span.textContent = text
  container.appendChild(span)
  const width = span.offsetWidth
  container.removeChild(span)
  return width
}

const getNodePath = (node, root) => {
  const path = []
  let current = node
  while (current && current !== root) {
    if (isElementNode(current)) {
      path.push(current)
    }
    current = current.parentNode
  }
  return path
}

const buildClosingTags = (nodes) => {
  return nodes.map(node => `</${node.tagName.toLowerCase()}>`).join('')
}

const buildOpeningTags = (nodes) => {
  return nodes.reverse().map(node => {
    const clone = node.cloneNode(false)
    clone.innerHTML = ''
    return clone.outerHTML
  }).join('')
}

const calculateRichTruncation = async () => {
  await nextTick()
  
  if (!fullContentRef.value || !containerRef.value) {
    return
  }

  const maxHeight = getMaxHeight(fullContentRef.value, props.lines)
  const fullHeight = fullContentRef.value.offsetHeight

  if (fullHeight <= maxHeight) {
    isTruncated.value = false
    clampedHtml.value = props.html
    return
  }

  isTruncated.value = true
  
  const tempContainer = document.createElement('div')
  tempContainer.innerHTML = props.html
  tempContainer.style.cssText = getComputedStyle(fullContentRef.value).cssText
  tempContainer.style.position = 'absolute'
  tempContainer.style.visibility = 'hidden'
  tempContainer.style.width = `${containerRef.value.clientWidth}px`
  document.body.appendChild(tempContainer)

  const textNodes = getTextNodes(tempContainer)
  let currentLine = 1
  let lastBreakableNode = null
  let lastBreakableIndex = 0

  const containerWidth = tempContainer.clientWidth
  let currentLineWidth = 0

  for (let i = 0; i < textNodes.length; i++) {
    const textNode = textNodes[i]
    const text = textNode.textContent
    const parentElement = textNode.parentElement
    
    const words = text.split('')
    let currentWordWidth = 0
    
    for (let j = 0; j < words.length; j++) {
      const char = words[j]
      const charWidth = measureTextWidth(char, parentElement)
      
      if (currentLineWidth + charWidth > containerWidth) {
        currentLine++
        
        if (currentLine > props.lines) {
          const range = document.createRange()
          range.setStart(textNode, 0)
          range.setEnd(textNode, j)
          
          const cloneContainer = tempContainer.cloneNode(true)
          const cloneTextNodes = getTextNodes(cloneContainer)
          
          if (cloneTextNodes[i]) {
            cloneTextNodes[i].textContent = text.substring(0, j)
            
            while (cloneTextNodes[i + 1]) {
              const nextNode = cloneTextNodes[i + 1]
              const parent = nextNode.parentNode
              if (parent) {
                parent.removeChild(nextNode)
              }
              cloneTextNodes.splice(i + 1, 1)
            }
          }

          const path = getNodePath(cloneTextNodes[i] || textNodes[i], cloneContainer)
          const ellipsisSpan = document.createElement('span')
          ellipsisSpan.textContent = props.ellipsis
          
          if (path.length > 0) {
            path[0].appendChild(ellipsisSpan)
          }

          clampedHtml.value = cloneContainer.innerHTML
          document.body.removeChild(tempContainer)
          return
        }
        
        currentLineWidth = charWidth
        lastBreakableNode = textNode
        lastBreakableIndex = j
      } else {
        currentLineWidth += charWidth
        
        if (/\s/.test(char)) {
          lastBreakableNode = textNode
          lastBreakableIndex = j + 1
        }
      }
    }
  }

  document.body.removeChild(tempContainer)
  clampedHtml.value = props.html
}

const toggle = () => {
  isExpanded.value = !isExpanded.value
}

useResizeObserver(containerRef, () => {
  calculateRichTruncation()
})

watch(() => props.html, () => {
  calculateRichTruncation()
})

watch(() => props.lines, () => {
  calculateRichTruncation()
})

onMounted(() => {
  calculateRichTruncation()
})
</script>

<style scoped>
.rich-line-clamp {
  position: relative;
}

.rich-line-clamp__full-content {
  display: none;
  word-break: break-word;
  overflow-wrap: break-word;
}

.rich-line-clamp__full-content--visible {
  display: block;
}

.rich-line-clamp__clamped-content {
  word-break: break-word;
  overflow-wrap: break-word;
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
</style>
