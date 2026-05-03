<template>
  <div class="inline-clamp" ref="containerRef">
    <span
      ref="shadowRef"
      class="inline-clamp__shadow"
    >
      {{ text }}
    </span>
    <span
      class="inline-clamp__content"
      :class="{ 'inline-clamp__content--tooltip': isTruncated }"
      :title="isTruncated ? text : ''"
    >
      {{ displayText }}
    </span>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'auto',
    validator: (value) => ['auto', 'filename', 'path', 'email'].includes(value)
  },
  ellipsis: {
    type: String,
    default: '...'
  },
  prefixLength: {
    type: Number,
    default: 5
  },
  suffixLength: {
    type: Number,
    default: 5
  }
})

const containerRef = ref(null)
const shadowRef = ref(null)
const isTruncated = ref(false)
const displayText = ref('')
const resizeObserver = ref(null)

const detectType = (text) => {
  if (props.type !== 'auto') return props.type
  
  if (/^[\w\.-]+@[\w\.-]+\.\w+$/.test(text)) {
    return 'email'
  }
  if (text.includes('/') || text.includes('\\')) {
    return 'path'
  }
  if (text.includes('.') && text.lastIndexOf('.') > 0 && text.lastIndexOf('.') < text.length - 1) {
    return 'filename'
  }
  return 'filename'
}

const parseFilename = (text) => {
  const lastDotIndex = text.lastIndexOf('.')
  if (lastDotIndex > 0 && lastDotIndex < text.length - 1) {
    return {
      name: text.substring(0, lastDotIndex),
      ext: text.substring(lastDotIndex)
    }
  }
  return {
    name: text,
    ext: ''
  }
}

const parseEmail = (text) => {
  const atIndex = text.indexOf('@')
  if (atIndex > 0 && atIndex < text.length - 1) {
    return {
      username: text.substring(0, atIndex),
      domain: text.substring(atIndex)
    }
  }
  return {
    username: text,
    domain: ''
  }
}

const parsePath = (text) => {
  const separator = text.includes('\\') ? '\\' : '/'
  const parts = text.split(separator)
  
  if (parts.length <= 1) {
    return {
      prefix: '',
      filename: text,
      separator
    }
  }
  
  const filename = parts[parts.length - 1]
  const lastDir = parts[parts.length - 2] || ''
  
  return {
    prefix: parts[0] || '',
    lastDir: lastDir,
    filename: filename,
    separator: separator,
    allParts: parts
  }
}

const measureText = (str, container) => {
  if (!str || !container) return 0
  const span = document.createElement('span')
  const style = getComputedStyle(container)
  span.style.font = style.font
  span.style.fontSize = style.fontSize
  span.style.fontFamily = style.fontFamily
  span.style.fontWeight = style.fontWeight
  span.style.letterSpacing = style.letterSpacing
  span.style.position = 'absolute'
  span.style.visibility = 'hidden'
  span.style.whiteSpace = 'nowrap'
  span.textContent = str
  container.appendChild(span)
  const width = span.offsetWidth
  container.removeChild(span)
  return width
}

const calculateTruncation = async () => {
  await nextTick()
  
  if (!containerRef.value || !shadowRef.value) {
    displayText.value = props.text
    isTruncated.value = false
    return
  }

  const containerWidth = containerRef.value.clientWidth
  const fullWidth = shadowRef.value.offsetWidth

  if (fullWidth <= containerWidth) {
    isTruncated.value = false
    displayText.value = props.text
    return
  }

  isTruncated.value = true
  const type = detectType(props.text)
  const ellipsisWidth = measureText(props.ellipsis, containerRef.value)

  if (type === 'email') {
    const { username, domain } = parseEmail(props.text)
    const domainWidth = measureText(domain, containerRef.value)
    const availableForUsername = containerWidth - ellipsisWidth - domainWidth
    
    if (availableForUsername <= 0) {
      displayText.value = props.ellipsis + domain
      return
    }
    
    let truncatedUser = ''
    let currentWidth = 0
    for (let i = 0; i < username.length; i++) {
      const charWidth = measureText(username[i], containerRef.value)
      if (currentWidth + charWidth > availableForUsername) {
        break
      }
      truncatedUser += username[i]
      currentWidth += charWidth
    }
    
    displayText.value = truncatedUser + props.ellipsis + domain
  } else if (type === 'path') {
    const { filename, separator, allParts } = parsePath(props.text)
    const filenameWidth = measureText(filename, containerRef.value)
    
    if (filenameWidth + ellipsisWidth >= containerWidth) {
      const availableForFile = containerWidth - ellipsisWidth
      let truncatedFile = ''
      let currentWidth = 0
      for (let i = 0; i < filename.length; i++) {
        const charWidth = measureText(filename[i], containerRef.value)
        if (currentWidth + charWidth > availableForFile) {
          break
        }
        truncatedFile += filename[i]
        currentWidth += charWidth
      }
      displayText.value = truncatedFile + props.ellipsis
      return
    }
    
    const firstTwoParts = allParts.slice(0, 2).join(separator) + (allParts.length > 2 ? separator : '')
    const lastPart = allParts.length > 1 ? allParts[allParts.length - 2] + separator : ''
    
    const firstTwoWidth = measureText(firstTwoParts, containerRef.value)
    const lastPartWidth = measureText(lastPart, containerRef.value)
    
    const middleAvailable = containerWidth - firstTwoWidth - lastPartWidth - filenameWidth - ellipsisWidth
    
    if (middleAvailable >= 0) {
      displayText.value = firstTwoParts + props.ellipsis + lastPart + filename
    } else {
      const minAvailable = containerWidth - filenameWidth - ellipsisWidth
      if (minAvailable > 0) {
        let truncatedDir = ''
        let currentWidth = 0
        for (let i = 0; i < lastPart.length; i++) {
          const charWidth = measureText(lastPart[i], containerRef.value)
          if (currentWidth + charWidth > minAvailable) {
            break
          }
          truncatedDir += lastPart[i]
          currentWidth += charWidth
        }
        displayText.value = truncatedDir + props.ellipsis + filename
      } else {
        displayText.value = props.ellipsis + filename
      }
    }
  } else {
    const { name, ext } = parseFilename(props.text)
    const extWidth = measureText(ext, containerRef.value)
    
    if (extWidth + ellipsisWidth >= containerWidth) {
      displayText.value = props.ellipsis + ext
      return
    }
    
    const availableForName = containerWidth - extWidth - ellipsisWidth
    
    if (availableForName >= measureText(name, containerRef.value)) {
      displayText.value = props.text
      isTruncated.value = false
      return
    }
    
    const targetPrefix = Math.min(props.prefixLength, Math.ceil(name.length / 2))
    const targetSuffix = Math.min(props.suffixLength, Math.floor(name.length / 2))
    
    let prefix = name.substring(0, targetPrefix)
    let suffix = name.substring(name.length - targetSuffix)
    
    let prefixW = measureText(prefix, containerRef.value)
    let suffixW = measureText(suffix, containerRef.value)
    
    while (prefixW + suffixW + ellipsisWidth > availableForName && (prefix.length > 0 || suffix.length > 0)) {
      if (prefix.length > suffix.length && prefix.length > 0) {
        prefix = prefix.substring(0, prefix.length - 1)
        prefixW = measureText(prefix, containerRef.value)
      } else if (suffix.length > 0) {
        suffix = suffix.substring(1)
        suffixW = measureText(suffix, containerRef.value)
      } else {
        break
      }
    }
    
    if (prefix.length === 0 && suffix.length === 0) {
      displayText.value = props.ellipsis + ext
    } else {
      displayText.value = prefix + props.ellipsis + suffix + ext
    }
  }
}

const startObserving = () => {
  if (!containerRef.value) return
  
  resizeObserver.value = new ResizeObserver(() => {
    calculateTruncation()
  })
  resizeObserver.value.observe(containerRef.value)
}

const stopObserving = () => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect()
    resizeObserver.value = null
  }
}

watch(() => props.text, () => {
  calculateTruncation()
})

watch(() => [props.type, props.ellipsis, props.prefixLength, props.suffixLength], () => {
  calculateTruncation()
})

onMounted(() => {
  startObserving()
  calculateTruncation()
})

onUnmounted(() => {
  stopObserving()
})
</script>

<style scoped>
.inline-clamp {
  position: relative;
  display: block;
  width: 100%;
  overflow: visible;
}

.inline-clamp__shadow {
  position: absolute;
  visibility: hidden;
  white-space: nowrap;
  pointer-events: none;
  top: 0;
  left: 0;
  overflow: visible;
}

.inline-clamp__content {
  display: inline;
  white-space: nowrap;
}

.inline-clamp__content--tooltip {
  cursor: help;
}
</style>
