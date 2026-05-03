<template>
  <div class="inline-clamp" ref="containerRef">
    <span
      ref="measureRef"
      class="inline-clamp__measure"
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
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useResizeObserver } from '@/composables/useResizeObserver'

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
    default: 8
  },
  suffixLength: {
    type: Number,
    default: 8
  }
})

const containerRef = ref(null)
const measureRef = ref(null)
const isTruncated = ref(false)
const displayText = ref('')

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
  const prefixParts = parts.slice(0, 2)
  
  return {
    prefix: prefixParts.join(separator) + separator,
    lastDir: lastDir,
    filename: filename,
    separator
  }
}

const measureStringWidth = (str, container) => {
  if (!str) return 0
  const span = document.createElement('span')
  span.style.cssText = getComputedStyle(container).cssText
  span.style.position = 'absolute'
  span.style.visibility = 'hidden'
  span.style.whiteSpace = 'nowrap'
  span.textContent = str
  container.appendChild(span)
  const width = span.offsetWidth
  container.removeChild(span)
  return width
}

const calculateInlineTruncation = async () => {
  await nextTick()
  
  if (!containerRef.value || !measureRef.value) {
    return
  }

  const containerWidth = containerRef.value.clientWidth
  const textWidth = measureRef.value.offsetWidth
  const ellipsisWidth = measureStringWidth(props.ellipsis, containerRef.value)

  if (textWidth <= containerWidth) {
    isTruncated.value = false
    displayText.value = props.text
    return
  }

  isTruncated.value = true
  const type = detectType(props.text)
  
  if (type === 'email') {
    const { username, domain } = parseEmail(props.text)
    const domainWidth = measureStringWidth(domain, containerRef.value)
    const availableWidth = containerWidth - ellipsisWidth - domainWidth
    
    if (availableWidth <= 0) {
      displayText.value = props.ellipsis + domain
      return
    }
    
    let truncatedUsername = ''
    let currentWidth = 0
    
    for (let i = 0; i < username.length; i++) {
      const charWidth = measureStringWidth(username[i], containerRef.value)
      if (currentWidth + charWidth > availableWidth) {
        break
      }
      truncatedUsername += username[i]
      currentWidth += charWidth
    }
    
    displayText.value = truncatedUsername + props.ellipsis + domain
  } else if (type === 'path') {
    const { prefix, lastDir, filename, separator } = parsePath(props.text)
    const filenameWidth = measureStringWidth(filename, containerRef.value)
    const lastDirWidth = measureStringWidth(lastDir + separator, containerRef.value)
    const prefixWidth = measureStringWidth(prefix, containerRef.value)
    
    const availableWidth = containerWidth - ellipsisWidth - filenameWidth - lastDirWidth
    
    if (availableWidth <= 0) {
      const minAvailable = containerWidth - ellipsisWidth - filenameWidth
      if (minAvailable > 0) {
        let truncatedDir = ''
        let currentWidth = 0
        for (let i = 0; i < lastDir.length; i++) {
          const charWidth = measureStringWidth(lastDir[i], containerRef.value)
          if (currentWidth + charWidth > minAvailable) {
            break
          }
          truncatedDir += lastDir[i]
          currentWidth += charWidth
        }
        displayText.value = truncatedDir + props.ellipsis + separator + filename
      } else {
        let truncatedFilename = ''
        let currentWidth = 0
        const fileAvailable = containerWidth - ellipsisWidth
        for (let i = 0; i < filename.length; i++) {
          const charWidth = measureStringWidth(filename[i], containerRef.value)
          if (currentWidth + charWidth > fileAvailable) {
            break
          }
          truncatedFilename += filename[i]
          currentWidth += charWidth
        }
        displayText.value = truncatedFilename + props.ellipsis
      }
      return
    }
    
    displayText.value = prefix + props.ellipsis + lastDir + separator + filename
  } else {
    const { name, ext } = parseFilename(props.text)
    const extWidth = measureStringWidth(ext, containerRef.value)
    const availableWidth = containerWidth - ellipsisWidth - extWidth
    
    if (availableWidth <= 0) {
      displayText.value = props.ellipsis + ext
      return
    }
    
    const prefixTarget = Math.min(props.prefixLength, Math.floor(name.length / 2))
    const suffixTarget = Math.min(props.suffixLength, Math.floor(name.length / 2))
    
    let prefix = name.substring(0, prefixTarget)
    let suffix = name.substring(name.length - suffixTarget)
    
    let prefixWidth = measureStringWidth(prefix, containerRef.value)
    let suffixWidth = measureStringWidth(suffix, containerRef.value)
    
    while (prefixWidth + suffixWidth + ellipsisWidth > availableWidth && (prefix.length > 0 || suffix.length > 0)) {
      if (prefix.length > suffix.length) {
        prefix = prefix.substring(0, prefix.length - 1)
        prefixWidth = measureStringWidth(prefix, containerRef.value)
      } else if (suffix.length > 0) {
        suffix = suffix.substring(1)
        suffixWidth = measureStringWidth(suffix, containerRef.value)
      } else {
        break
      }
    }
    
    displayText.value = prefix + props.ellipsis + suffix + ext
  }
}

useResizeObserver(containerRef, () => {
  calculateInlineTruncation()
})

watch(() => props.text, () => {
  calculateInlineTruncation()
})

watch(() => [props.type, props.ellipsis, props.prefixLength, props.suffixLength], () => {
  calculateInlineTruncation()
})

onMounted(() => {
  calculateInlineTruncation()
})
</script>

<style scoped>
.inline-clamp {
  position: relative;
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.inline-clamp__measure {
  position: absolute;
  visibility: hidden;
  white-space: nowrap;
  pointer-events: none;
}

.inline-clamp__content {
  display: inline;
}

.inline-clamp__content--tooltip {
  cursor: help;
}
</style>
