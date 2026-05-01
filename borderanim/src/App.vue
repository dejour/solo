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

const baseBlobPath = "M220,60 C360,30 510,70 540,200 C570,330 510,430 420,480 C330,530 220,560 140,520 C60,480 20,380 40,280 C60,180 130,80 220,60 Z"

const textBlobPath = "M220,10 C380,0 545,25 585,165 C625,305 560,415 460,475 C360,535 240,570 150,525 C60,480 10,375 35,265 C60,155 140,15 220,10 Z"

const clipPathD = computed(() => baseBlobPath)
const textPathD = computed(() => textBlobPath)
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
