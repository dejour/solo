<template>
  <div class="app">
    <h1>头像轮播堆叠动效</h1>
    <AvatarCarousel 
      :avatars="avatars"
      :avatar-size="100"
      :overlap="30"
      :duration="2500"
      :animation-duration="600"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AvatarCarousel from './components/AvatarCarousel.vue'

const avatars = ref([
  {
    src: 'https://i.pravatar.cc/150?img=1',
    alt: 'User 1'
  },
  {
    src: 'https://i.pravatar.cc/150?img=2',
    alt: 'User 2'
  },
  {
    src: 'https://i.pravatar.cc/150?img=3',
    alt: 'User 3'
  },
  {
    src: 'https://i.pravatar.cc/150?img=4',
    alt: 'User 4'
  },
  {
    src: 'https://i.pravatar.cc/150?img=5',
    alt: 'User 5'
  },
  {
    src: 'https://i.pravatar.cc/150?img=6',
    alt: 'User 6'
  },
  {
    src: 'https://i.pravatar.cc/150?img=7',
    alt: 'User 7'
  },
  {
    src: 'https://i.pravatar.cc/150?img=8',
    alt: 'User 8'
  }
])
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 40px;
}

h1 {
  font-size: 2rem;
  color: #333;
  margin-bottom: 40px;
  font-weight: 600;
}
</style>
