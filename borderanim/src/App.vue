<template>
  <div class="blob-container">
    <svg
      class="blob-svg"
      viewBox="0 0 600 600"
      xmlns="http://www.w3.org/2000/svg"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
    >
      <defs>
        <clipPath id="blob-clip">
          <path
            :d="clipPathD"
          />
        </clipPath>
        
        <linearGradient id="text-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>

        <path
          id="text-path"
          :d="textPathD"
          fill="none"
          stroke="none"
          :transform="textPathTransform"
        />
      </defs>

      <g class="image-wrapper" :class="{ 'image-hovered': isHovered }">
        <image
          href="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=portrait%20of%20a%20beautiful%20young%20woman%20with%20soft%20natural%20lighting%20professional%20photography&image_size=square_hd"
          clip-path="url(#blob-clip)"
          x="50"
          y="50"
          width="500"
          height="500"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <g class="text-container">
        <text
          class="circular-text"
          :class="{ 'text-hover': isHovered }"
          font-family="'Arial', sans-serif"
          font-size="18"
          font-weight="600"
          letter-spacing="3"
        >
          <textPath href="#text-path" startOffset="0%">
            <animate
              attributeName="startOffset"
              from="0%"
              to="-100%"
              dur="30s"
              repeatCount="indefinite"
            />
            ★ CREATIVE DESIGN ★ INNOVATION ★ ART ★ STYLE ★ CREATIVE DESIGN ★ INNOVATION ★ ART ★ STYLE ★ CREATIVE DESIGN ★ INNOVATION ★ ART ★ STYLE ★
          </textPath>
        </text>
        <text
          class="circular-text"
          :class="{ 'text-hover': isHovered }"
          font-family="'Arial', sans-serif"
          font-size="18"
          font-weight="600"
          letter-spacing="3"
        >
          <textPath href="#text-path" startOffset="100%">
            <animate
              attributeName="startOffset"
              from="100%"
              to="0%"
              dur="30s"
              repeatCount="indefinite"
            />
            ★ CREATIVE DESIGN ★ INNOVATION ★ ART ★ STYLE ★ CREATIVE DESIGN ★ INNOVATION ★ ART ★ STYLE ★ CREATIVE DESIGN ★ INNOVATION ★ ART ★ STYLE ★
          </textPath>
        </text>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const isHovered = ref(false)

const baseBlobPath = "M160,70 C300,30 480,60 520,180 C560,300 540,400 460,460 C380,520 280,550 180,530 C80,510 30,430 50,330 C70,230 130,100 160,70 Z"

const clipPathD = computed(() => baseBlobPath)
const textPathD = computed(() => baseBlobPath)

const textPathTransform = computed(() => {
  const centerX = 300
  const centerY = 300
  const scale = 1.02
  const translateX = centerX * (1 - scale)
  const translateY = centerY * (1 - scale)
  return `translate(${translateX}, ${translateY}) scale(${scale})`
})
</script>

<style scoped>
.blob-container {
  position: relative;
  width: 500px;
  height: 500px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.blob-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  cursor: pointer;
}

.image-wrapper {
  transform-origin: center;
  transform: scale(1);
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.image-hovered {
  transform: scale(1.08);
}

.circular-text {
  fill: url(#text-gradient);
  transition: all 0.4s ease;
}

.text-hover {
  fill: white;
  mix-blend-mode: difference;
  filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.5));
}
</style>
