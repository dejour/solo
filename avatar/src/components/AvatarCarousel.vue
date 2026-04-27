<template>
  <div class="avatar-carousel">
    <div class="avatar-track" :style="trackStyle">
      <div
        v-for="slot in slots"
        :key="slot.id"
        class="avatar-item"
        :style="getSlotStyle(slot)"
      >
        <img
          v-if="slot.avatar"
          :src="slot.avatar.src"
          :alt="slot.avatar.alt || 'Avatar'"
          class="avatar-image"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue'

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
const slotCount = 5

const trackStyle = computed(() => ({
  width: `${props.avatarSize + (visibleCount - 1) * step.value}px`,
  height: `${props.avatarSize}px`,
  position: 'relative'
}))

const currentStartIndex = ref(0)
const isAnimating = ref(false)

const slots = reactive([
  { id: 'slot-0', avatar: null, x: -1, opacity: 0 },
  { id: 'slot-1', avatar: null, x: 0, opacity: 1 },
  { id: 'slot-2', avatar: null, x: 1, opacity: 1 },
  { id: 'slot-3', avatar: null, x: 2, opacity: 1 },
  { id: 'slot-4', avatar: null, x: 3, opacity: 1 }
])

const initSlots = () => {
  if (props.avatars.length === 0) return
  
  slots[0].avatar = null
  slots[0].x = -1
  slots[0].opacity = 0
  
  for (let i = 1; i < slotCount; i++) {
    const avatarIndex = (i - 1) % props.avatars.length
    slots[i].avatar = props.avatars[avatarIndex]
    slots[i].x = i - 1
    slots[i].opacity = 1
  }
}

const startAnimationCycle = () => {
  if (isAnimating.value || props.avatars.length === 0) return
  
  isAnimating.value = true
  
  const exitingAvatar = slots[1].avatar
  
  for (let i = 1; i < slotCount - 1; i++) {
    slots[i].avatar = slots[i + 1].avatar
  }
  
  const nextAvatarIndex = (currentStartIndex.value + visibleCount) % props.avatars.length
  slots[slotCount - 1].avatar = props.avatars[nextAvatarIndex]
  
  slots[0].avatar = exitingAvatar
  slots[0].x = 0
  slots[0].opacity = 1
  
  for (let i = 1; i < slotCount; i++) {
    slots[i].x = i
    slots[i].opacity = i === slotCount - 1 ? 0 : 1
  }
  
  setTimeout(() => {
    slots[0].x = -1
    slots[0].opacity = 0
    
    for (let i = 1; i < slotCount; i++) {
      slots[i].x = i - 1
      slots[i].opacity = 1
    }
    
    setTimeout(() => {
      slots[0].avatar = null
      currentStartIndex.value = (currentStartIndex.value + 1) % props.avatars.length
      isAnimating.value = false
    }, props.animationDuration)
  }, 50)
}

const getSlotStyle = (slot) => {
  if (!slot.avatar) {
    return {
      display: 'none'
    }
  }
  
  const animationDur = `${props.animationDuration}ms`
  const translateX = slot.x * step.value
  
  return {
    width: `${props.avatarSize}px`,
    height: `${props.avatarSize}px`,
    transform: `translateX(${translateX}px)`,
    opacity: slot.opacity,
    zIndex: slot.x >= 0 ? Math.floor(slot.x) : -1,
    transition: `transform ${animationDur} ease-in-out, opacity ${animationDur} ease-in-out`,
    position: 'absolute',
    left: '0',
    top: '0'
  }
}

let animationTimer = null

const startAutoAnimation = () => {
  animationTimer = setInterval(() => {
    startAnimationCycle()
  }, props.duration)
}

onMounted(() => {
  if (props.avatars.length > 0) {
    initSlots()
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
