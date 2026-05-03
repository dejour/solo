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
      separator,
      allParts: parts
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

const measureTextWidth = (str, container) => {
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

const truncateMiddle = (str, container, maxWidth, ellipsis) => {
  if (!str) return str
  
  const ellipsisWidth = measureTextWidth(ellipsis, container)
  const fullWidth = measureTextWidth(str, container)
  
  if (fullWidth <= maxWidth) {
    return str
  }
  
  let result = str
  let left = 0
  let right = str.length
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    const takeFromLeft = Math.ceil(mid / 2)
    const takeFromRight = mid - takeFromLeft
    
    const testStr = str.substring(0, takeFromLeft) + ellipsis + str.substring(str.length - takeFromRight)
    const testWidth = measureTextWidth(testStr, container)
    
    if (testWidth <= maxWidth) {
      result = testStr
      left = mid + 1
    } else {
      right = mid - 1
    }
  }
  
  return result
}

const truncateSmart = async () => {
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
  const ellipsisWidth = measureTextWidth(props.ellipsis, containerRef.value)

  if (type === 'email') {
    const { username, domain } = parseEmail(props.text)
    const domainWidth = measureTextWidth(domain, containerRef.value)
    
    const availableForUsername = containerWidth - ellipsisWidth - domainWidth
    
    if (availableForUsername <= 0) {
      if (domainWidth + ellipsisWidth <= containerWidth) {
        displayText.value = props.ellipsis + domain
      } else {
        displayText.value = truncateMiddle(props.text, containerRef.value, containerWidth, props.ellipsis)
      }
      return
    }
    
    const usernameFullWidth = measureTextWidth(username, containerRef.value)
    
    if (usernameFullWidth <= availableForUsername) {
      displayText.value = props.text
      isTruncated.value = false
      return
    }
    
    const truncatedUsername = truncateMiddle(username, containerRef.value, availableForUsername, props.ellipsis)
    displayText.value = truncatedUsername + domain
  } else if (type === 'path') {
    const { filename, separator, allParts } = parsePath(props.text)
    const filenameWidth = measureTextWidth(filename, containerRef.value)
    
    if (filenameWidth + ellipsisWidth > containerWidth) {
      displayText.value = truncateMiddle(filename, containerRef.value, containerWidth, props.ellipsis)
      return
    }
    
    if (allParts.length <= 2) {
      const availableForPath = containerWidth - filenameWidth
      const pathWithoutFilename = allParts.slice(0, -1).join(separator) + (allParts.length > 1 ? separator : '')
      
      if (measureTextWidth(pathWithoutFilename, containerRef.value) <= availableForPath) {
        displayText.value = props.text
        isTruncated.value = false
        return
      }
      
      const truncatedPath = truncateMiddle(pathWithoutFilename, containerRef.value, availableForPath, props.ellipsis)
      displayText.value = truncatedPath + filename
      return
    }
    
    const firstPart = allParts[0] + separator
    const firstPartWidth = measureTextWidth(firstPart, containerRef.value)
    const lastDir = allParts[allParts.length - 2] + separator
    const lastDirWidth = measureTextWidth(lastDir, containerRef.value)
    
    const requiredForStructure = firstPartWidth + ellipsisWidth + lastDirWidth + filenameWidth
    
    if (requiredForStructure <= containerWidth) {
      displayText.value = firstPart + props.ellipsis + lastDir + filename
    } else {
      const minRequired = ellipsisWidth + lastDirWidth + filenameWidth
      if (minRequired <= containerWidth) {
        const availableForFirst = containerWidth - ellipsisWidth - lastDirWidth - filenameWidth
        let firstTruncated = firstPart
        while (firstTruncated.length > 0 && 
               measureTextWidth(firstTruncated, containerRef.value) > availableForFirst) {
          firstTruncated = firstTruncated.substring(0, firstTruncated.length - 1)
        }
        displayText.value = firstTruncated + props.ellipsis + lastDir + filename
      } else {
        const filenameAvailable = containerWidth - ellipsisWidth
        if (filenameWidth <= filenameAvailable) {
          displayText.value = props.ellipsis + separator + filename
        } else {
          displayText.value = truncateMiddle(filename, containerRef.value, containerWidth, props.ellipsis)
        }
      }
    }
  } else {
    const { name, ext } = parseFilename(props.text)
    const extWidth = measureTextWidth(ext, containerRef.value)
    
    if (extWidth + ellipsisWidth > containerWidth) {
      displayText.value = truncateMiddle(props.text, containerRef.value, containerWidth, props.ellipsis)
      return
    }
    
    const availableForName = containerWidth - extWidth
    
    const nameFullWidth = measureTextWidth(name, containerRef.value)
    
    if (nameFullWidth <= availableForName) {
      displayText.value = props.text
      isTruncated.value = false
      return
    }
    
    const truncatedName = truncateMiddle(name, containerRef.value, availableForName, props.ellipsis)
    displayText.value = truncatedName + ext
  }
}

const startObserving = () => {
  if (!containerRef.value) return
  
  resizeObserver.value = new ResizeObserver(() => {
    truncateSmart()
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
  truncateSmart()
})

watch(() => [props.type, props.ellipsis], () => {
  truncateSmart()
})

onMounted(() => {
  startObserving()
  truncateSmart()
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
