<template>
  <div class="markdown-renderer">
    <div class="markdown-content" v-html="renderedContent"></div>
    <span v-if="isStreaming && showCursor" class="cursor">|</span>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { marked } from 'marked'
import hljs from 'highlight.js'

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  isStreaming: {
    type: Boolean,
    default: false
  }
})

const showCursor = ref(true)
let cursorInterval = null

const renderedContent = computed(() => {
  if (!props.content) {
    return ''
  }
  
  let text = props.content
  
  const codeBlockStart = text.indexOf('```')
  if (codeBlockStart !== -1) {
    const afterStart = text.substring(codeBlockStart + 3)
    const nextBackticks = afterStart.indexOf('```')
    
    if (nextBackticks === -1) {
      const beforeCode = text.substring(0, codeBlockStart)
      
      let lang = ''
      let codeStartIndex = codeBlockStart + 3
      
      const firstNewLine = afterStart.indexOf('\n')
      if (firstNewLine !== -1) {
        lang = afterStart.substring(0, firstNewLine).trim()
        codeStartIndex = codeBlockStart + 3 + firstNewLine + 1
      }
      
      const codeContent = text.substring(codeStartIndex)
      
      let beforeHtml = ''
      if (beforeCode.trim()) {
        try {
          beforeHtml = marked.parse(beforeCode)
        } catch (e) {
          beforeHtml = '<p>' + escapeHtml(beforeCode) + '</p>'
        }
      }
      
      let highlightedCode = ''
      try {
        if (codeContent) {
          if (lang && hljs.getLanguage(lang)) {
            highlightedCode = hljs.highlight(codeContent, { language: lang }).value
          } else {
            highlightedCode = hljs.highlightAuto(codeContent).value
          }
        }
      } catch (e) {
        highlightedCode = escapeHtml(codeContent)
      }
      
      const langClass = lang ? 'language-' + lang : ''
      const codeHtml = '<pre><code class="hljs ' + langClass + '">' + highlightedCode + '</code></pre>'
      
      return beforeHtml + codeHtml
    }
  }
  
  try {
    return marked.parse(text)
  } catch (e) {
    return '<p>' + escapeHtml(text) + '</p>'
  }
})

function escapeHtml(text) {
  if (!text) return ''
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

const startCursorBlink = () => {
  if (cursorInterval) {
    clearInterval(cursorInterval)
  }
  cursorInterval = setInterval(() => {
    showCursor.value = !showCursor.value
  }, 530)
}

const stopCursorBlink = () => {
  if (cursorInterval) {
    clearInterval(cursorInterval)
    cursorInterval = null
  }
  showCursor.value = false
}

watch(() => props.isStreaming, (newVal) => {
  if (newVal) {
    startCursorBlink()
  } else {
    stopCursorBlink()
  }
}, { immediate: true })

onMounted(() => {
  marked.setOptions({
    highlight: function(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext'
      return hljs.highlight(code, { language: language }).value
    },
    breaks: true,
    gfm: true
  })
  
  if (props.isStreaming) {
    startCursorBlink()
  }
})

onUnmounted(() => {
  stopCursorBlink()
})
</script>

<style scoped>
.markdown-renderer {
  line-height: 1.6;
}

.markdown-content {
  display: block;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3),
.markdown-content :deep(h4),
.markdown-content :deep(h5),
.markdown-content :deep(h6) {
  margin: 16px 0 8px 0;
  font-weight: 600;
  line-height: 1.3;
}

.markdown-content :deep(h1) {
  font-size: 1.5em;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 8px;
}

.markdown-content :deep(h2) {
  font-size: 1.3em;
  border-bottom: 1px solid #f3f4f6;
  padding-bottom: 6px;
}

.markdown-content :deep(h3) {
  font-size: 1.15em;
}

.markdown-content :deep(h4),
.markdown-content :deep(h5),
.markdown-content :deep(h6) {
  font-size: 1em;
}

.markdown-content :deep(p) {
  margin: 8px 0;
}

.markdown-content :deep(ul),
.markdown-content :deep(ol) {
  margin: 8px 0;
  padding-left: 24px;
}

.markdown-content :deep(li) {
  margin: 4px 0;
}

.markdown-content :deep(code) {
  background-color: rgba(102, 126, 234, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Fira Code', 'Monaco', 'Consolas', monospace;
  font-size: 0.9em;
  color: #667eea;
}

.markdown-content :deep(pre) {
  background-color: #1e1e1e;
  border-radius: 8px;
  padding: 16px;
  margin: 12px 0;
  overflow-x: auto;
  border: 1px solid #333;
}

.markdown-content :deep(pre code) {
  background-color: transparent;
  padding: 0;
  color: #d4d4d4;
  font-size: 0.85em;
  line-height: 1.5;
  display: block;
  white-space: pre;
}

.markdown-content :deep(strong) {
  font-weight: 600;
  color: #1f2937;
}

.markdown-content :deep(em) {
  font-style: italic;
}

.markdown-content :deep(blockquote) {
  border-left: 4px solid #667eea;
  padding-left: 16px;
  margin: 12px 0;
  color: #6b7280;
  font-style: italic;
}

.markdown-content :deep(a) {
  color: #667eea;
  text-decoration: none;
  border-bottom: 1px solid rgba(102, 126, 234, 0.3);
}

.markdown-content :deep(a:hover) {
  border-bottom-color: #667eea;
}

.markdown-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
}

.markdown-content :deep(th),
.markdown-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 8px 12px;
  text-align: left;
}

.markdown-content :deep(th) {
  background-color: #f9fafb;
  font-weight: 600;
}

.markdown-content :deep(hr) {
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 16px 0;
}

.markdown-content :deep(img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 8px 0;
}

.cursor {
  display: inline-block;
  color: #667eea;
  font-weight: bold;
  animation: cursorBlink 0.53s infinite;
  margin-left: 2px;
  vertical-align: text-bottom;
}

@keyframes cursorBlink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}
</style>
