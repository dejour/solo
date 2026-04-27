<template>
  <div class="avatar-carousel">
    <div class="avatar-track" :style="trackStyle">
      <div
        v-for="item in displayItems"
        :key="item.key"
        class="avatar-item"
        :style="getItemStyle(item)"
      >
        <img
          :src="item.avatar.src"
          :alt="item.avatar.alt || 'Avatar'"
          class="avatar-image"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  avatars: {
    type: Array,
    required: true
  },
  avatarSize: {
    type: Number,
    default: 80
  },
  overlap: {
    type: Number,
    default: 20
  },
  duration: {
    type: Number,
    default: 3000
  },
  animationDuration: {
    type: Number,
    default: 500
  }
})

const step = computed(() => props.avatarSize - props.overlap)
const visibleCount = 4

const trackStyle = computed(() => ({
  width: `${props.avatarSize + (visibleCount - 1) * step.value}px`,
  height: `${props.avatarSize}px`,
  position: 'relative'
}))

const currentStartIndex = ref(0)
const animationPhase = ref('idle')

const displayItems = computed(() => {
  const result = []
  const total = props.avatars.length
  
  if (animationPhase.value === 'idle') {
    for (let i = 0; i < visibleCount; i++) {
      const avatarIndex = (currentStartIndex.value + i) % total
      result.push({
        key: `avatar-${avatarIndex}`,
        avatar: props.avatars[avatarIndex],
        x: i * step.value,
        opacity: 1,
        zIndex: i
      })
    }
  } else if (animationPhase.value === 'prepare') {
    for (let i = 0; i < visibleCount + 1; i++) {
      const avatarIndex = (currentStartIndex.value + i) % total
      result.push({
        key: `avatar-${avatarIndex}`,
        avatar: props.avatars[avatarIndex],
        x: i * step.value,
        opacity: i === visibleCount ? 0 : 1,
        zIndex: i
      })
    }
  } else if (animationPhase.value === 'animate') {
    for (let i = 0; i < visibleCount + 1; i++) {
      const avatarIndex = (currentStartIndex.value + i) % total
      result.push({
        key: `avatar-${avatarIndex}`,
        avatar: props.avatars[avatarIndex],
        x: (i - 1) * step.value,
        opacity: i === 0 ? 0 : 1,
        zIndex: i - 1
      })
    }
  }
  
  return result
})

const getItemStyle = (item) => {
  const animationDur = `${props.animationDuration}ms`
  
  return {
    width: `${props.avatarSize}px`,
    height: `${props.avatarSize}px`,
    transform: `translateX(${item.x}px)`,
    opacity: item.opacity,
    zIndex: item.zIndex,
    transition: animationPhase.value === 'animate' 
      ? `transform ${animationDur} ease-in-out, opacity ${animationDur} ease-in-out`
      : 'none',
    position: 'absolute',
    left: '0',
    top: '0'
  }
}

let animationTimer = null

const startAnimationCycle = () => {
  if (animationPhase.value !== 'idle' || props.avatars.length === 0) return
  
  animationPhase.value = 'prepare'
  
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      animationPhase.value = 'animate'
      
      setTimeout(() => {
        currentStartIndex.value = (currentStartIndex.value + 1) % props.avatars.length
        animationPhase.value = 'idle'
      }, props.animationDuration)
    })
  })
}

const startAutoAnimation = () => {
  animationTimer = setInterval(() => {
    startAnimationCycle()
  }, props.duration)
}

onMounted(() => {
  if (props.avatars.length > 0) {
    startAutoAnimation()
  }
})

onUnmounted(() => {
  if (animationTimer) {
    clearInterval(animationTimer)
  }
})
</script>

<style scoped>
.avatar-carousel {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}

.avatar-track {
  position: relative;
}

.avatar-item {
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
  background-color: #f0f0f0;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}
</style>
