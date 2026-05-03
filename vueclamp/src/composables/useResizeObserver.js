import { ref, onMounted, onUnmounted, watch } from 'vue'

export function useResizeObserver(elementRef, callback) {
  const observer = ref(null)

  const startObserving = () => {
    if (!elementRef.value || observer.value) return

    observer.value = new ResizeObserver((entries) => {
      if (callback) {
        callback(entries[0])
      }
    })

    observer.value.observe(elementRef.value)
  }

  const stopObserving = () => {
    if (observer.value) {
      observer.value.disconnect()
      observer.value = null
    }
  }

  onMounted(() => {
    startObserving()
  })

  onUnmounted(() => {
    stopObserving()
  })

  watch(elementRef, (newEl) => {
    if (newEl) {
      stopObserving()
      startObserving()
    }
  })

  return {
    startObserving,
    stopObserving
  }
}
