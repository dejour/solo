<template>
  <div class="rain-container">
    <svg class="rain-drop-template" viewBox="0 0 10 20">
      <defs>
        <radialGradient id="rain-gradient" cx="50%" cy="30%" r="50%">
          <stop offset="0%" style="stop-color:#a8d8ea;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#5dade2;stop-opacity:0.4" />
        </radialGradient>
      </defs>
      <path d="M5 0 C5 0, 10 8, 10 12 C10 16.4, 7.8 20, 5 20 C2.2 20, 0 16.4, 0 12 C0 8, 5 0, 5 0" fill="url(#rain-gradient)" />
    </svg>

    <div class="rain-layer rain-layer-1">
      <div v-for="i in 20" :key="`layer1-${i}`" class="rain-drop"></div>
    </div>
    <div class="rain-layer rain-layer-2">
      <div v-for="i in 30" :key="`layer2-${i}`" class="rain-drop"></div>
    </div>
    <div class="rain-layer rain-layer-3">
      <div v-for="i in 50" :key="`layer3-${i}`" class="rain-drop"></div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.rain-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.rain-drop-template {
  position: absolute;
  width: 0;
  height: 0;
  visibility: hidden;
}

.rain-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.rain-drop {
  position: absolute;
  top: -20px;
  width: var(--drop-size);
  height: calc(var(--drop-size) * 2);
  animation: fall var(--fall-duration) linear infinite;
  animation-delay: var(--fall-delay);
  opacity: var(--drop-opacity);
  left: var(--drop-x);
}

.rain-drop::before {
  content: '';
  display: block;
  width: 100%;
  height: 100%;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 20'%3E%3Cdefs%3E%3CradialGradient id='g' cx='50%25' cy='30%25' r='50%25'%3E%3Cstop offset='0%25' style='stop-color:%23a8d8ea;stop-opacity:0.8'/%3E%3Cstop offset='100%25' style='stop-color:%235dade2;stop-opacity:0.4'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath d='M5 0 C5 0,10 8,10 12 C10 16.4,7.8 20,5 20 C2.2 20,0 16.4,0 12 C0 8,5 0,5 0' fill='url(%23g)'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

@keyframes fall {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(calc(100vh + 20px));
  }
}

.rain-layer-1 .rain-drop {
  --fall-duration: 3s;
  --drop-size: 4px;
  --drop-opacity: 0.3;
}

.rain-layer-2 .rain-drop {
  --fall-duration: 4s;
  --drop-size: 6px;
  --drop-opacity: 0.5;
}

.rain-layer-3 .rain-drop {
  --fall-duration: 5s;
  --drop-size: 8px;
  --drop-opacity: 0.7;
}

.rain-layer-1 .rain-drop:nth-child(1) { --drop-x: 2%; --fall-delay: 0s; --fall-duration: 2.8s; }
.rain-layer-1 .rain-drop:nth-child(2) { --drop-x: 7%; --fall-delay: 0.5s; --fall-duration: 3.2s; }
.rain-layer-1 .rain-drop:nth-child(3) { --drop-x: 12%; --fall-delay: 1.2s; --fall-duration: 2.6s; }
.rain-layer-1 .rain-drop:nth-child(4) { --drop-x: 18%; --fall-delay: 0.8s; --fall-duration: 3.1s; }
.rain-layer-1 .rain-drop:nth-child(5) { --drop-x: 23%; --fall-delay: 1.5s; --fall-duration: 2.9s; }
.rain-layer-1 .rain-drop:nth-child(6) { --drop-x: 28%; --fall-delay: 0.3s; --fall-duration: 3.3s; }
.rain-layer-1 .rain-drop:nth-child(7) { --drop-x: 34%; --fall-delay: 1.8s; --fall-duration: 2.7s; }
.rain-layer-1 .rain-drop:nth-child(8) { --drop-x: 39%; --fall-delay: 0.6s; --fall-duration: 3.0s; }
.rain-layer-1 .rain-drop:nth-child(9) { --drop-x: 45%; --fall-delay: 1.1s; --fall-duration: 2.8s; }
.rain-layer-1 .rain-drop:nth-child(10) { --drop-x: 50%; --fall-delay: 0.9s; --fall-duration: 3.2s; }
.rain-layer-1 .rain-drop:nth-child(11) { --drop-x: 56%; --fall-delay: 1.4s; --fall-duration: 2.9s; }
.rain-layer-1 .rain-drop:nth-child(12) { --drop-x: 61%; --fall-delay: 0.2s; --fall-duration: 3.1s; }
.rain-layer-1 .rain-drop:nth-child(13) { --drop-x: 67%; --fall-delay: 1.6s; --fall-duration: 2.7s; }
.rain-layer-1 .rain-drop:nth-child(14) { --drop-x: 72%; --fall-delay: 0.7s; --fall-duration: 3.0s; }
.rain-layer-1 .rain-drop:nth-child(15) { --drop-x: 78%; --fall-delay: 1.3s; --fall-duration: 2.8s; }
.rain-layer-1 .rain-drop:nth-child(16) { --drop-x: 83%; --fall-delay: 0.4s; --fall-duration: 3.3s; }
.rain-layer-1 .rain-drop:nth-child(17) { --drop-x: 88%; --fall-delay: 1.0s; --fall-duration: 2.6s; }
.rain-layer-1 .rain-drop:nth-child(18) { --drop-x: 93%; --fall-delay: 1.7s; --fall-duration: 3.1s; }
.rain-layer-1 .rain-drop:nth-child(19) { --drop-x: 97%; --fall-delay: 0.1s; --fall-duration: 2.9s; }
.rain-layer-1 .rain-drop:nth-child(20) { --drop-x: 1%; --fall-delay: 1.9s; --fall-duration: 3.2s; }

.rain-layer-2 .rain-drop:nth-child(1) { --drop-x: 3%; --fall-delay: 0.2s; --fall-duration: 3.8s; --drop-opacity: 0.45; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(2) { --drop-x: 8%; --fall-delay: 1.1s; --fall-duration: 4.2s; --drop-opacity: 0.55; --drop-size: 7px; }
.rain-layer-2 .rain-drop:nth-child(3) { --drop-x: 13%; --fall-delay: 0.6s; --fall-duration: 3.9s; --drop-opacity: 0.48; --drop-size: 5.5px; }
.rain-layer-2 .rain-drop:nth-child(4) { --drop-x: 19%; --fall-delay: 1.5s; --fall-duration: 4.1s; --drop-opacity: 0.52; --drop-size: 6.5px; }
.rain-layer-2 .rain-drop:nth-child(5) { --drop-x: 24%; --fall-delay: 0.8s; --fall-duration: 3.7s; --drop-opacity: 0.47; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(6) { --drop-x: 29%; --fall-delay: 1.8s; --fall-duration: 4.3s; --drop-opacity: 0.58; --drop-size: 7.5px; }
.rain-layer-2 .rain-drop:nth-child(7) { --drop-x: 35%; --fall-delay: 0.4s; --fall-duration: 4.0s; --drop-opacity: 0.50; --drop-size: 6px; }
.rain-layer-2 .rain-drop:nth-child(8) { --drop-x: 40%; --fall-delay: 1.2s; --fall-duration: 3.8s; --drop-opacity: 0.46; --drop-size: 5.5px; }
.rain-layer-2 .rain-drop:nth-child(9) { --drop-x: 46%; --fall-delay: 0.7s; --fall-duration: 4.1s; --drop-opacity: 0.54; --drop-size: 6.5px; }
.rain-layer-2 .rain-drop:nth-child(10) { --drop-x: 51%; --fall-delay: 1.6s; --fall-duration: 3.9s; --drop-opacity: 0.49; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(11) { --drop-x: 57%; --fall-delay: 0.3s; --fall-duration: 4.2s; --drop-opacity: 0.56; --drop-size: 7px; }
.rain-layer-2 .rain-drop:nth-child(12) { --drop-x: 62%; --fall-delay: 1.9s; --fall-duration: 3.7s; --drop-opacity: 0.45; --drop-size: 5.5px; }
.rain-layer-2 .rain-drop:nth-child(13) { --drop-x: 68%; --fall-delay: 1.0s; --fall-duration: 4.0s; --drop-opacity: 0.53; --drop-size: 6.5px; }
.rain-layer-2 .rain-drop:nth-child(14) { --drop-x: 73%; --fall-delay: 0.5s; --fall-duration: 3.8s; --drop-opacity: 0.48; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(15) { --drop-x: 79%; --fall-delay: 1.4s; --fall-duration: 4.3s; --drop-opacity: 0.57; --drop-size: 7.5px; }
.rain-layer-2 .rain-drop:nth-child(16) { --drop-x: 84%; --fall-delay: 0.9s; --fall-duration: 3.9s; --drop-opacity: 0.51; --drop-size: 6px; }
.rain-layer-2 .rain-drop:nth-child(17) { --drop-x: 89%; --fall-delay: 1.7s; --fall-duration: 4.1s; --drop-opacity: 0.55; --drop-size: 6.5px; }
.rain-layer-2 .rain-drop:nth-child(18) { --drop-x: 94%; --fall-delay: 0.1s; --fall-duration: 3.7s; --drop-opacity: 0.44; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(19) { --drop-x: 98%; --fall-delay: 1.3s; --fall-duration: 4.2s; --drop-opacity: 0.56; --drop-size: 7px; }
.rain-layer-2 .rain-drop:nth-child(20) { --drop-x: 2%; --fall-delay: 0.6s; --fall-duration: 4.0s; --drop-opacity: 0.50; --drop-size: 6px; }
.rain-layer-2 .rain-drop:nth-child(21) { --drop-x: 6%; --fall-delay: 1.1s; --fall-duration: 3.8s; --drop-opacity: 0.47; --drop-size: 5.5px; }
.rain-layer-2 .rain-drop:nth-child(22) { --drop-x: 11%; --fall-delay: 0.4s; --fall-duration: 4.1s; --drop-opacity: 0.54; --drop-size: 6.5px; }
.rain-layer-2 .rain-drop:nth-child(23) { --drop-x: 16%; --fall-delay: 1.5s; --fall-duration: 3.9s; --drop-opacity: 0.49; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(24) { --drop-x: 21%; --fall-delay: 0.8s; --fall-duration: 4.2s; --drop-opacity: 0.56; --drop-size: 7px; }
.rain-layer-2 .rain-drop:nth-child(25) { --drop-x: 26%; --fall-delay: 1.8s; --fall-duration: 3.7s; --drop-opacity: 0.45; --drop-size: 5.5px; }
.rain-layer-2 .rain-drop:nth-child(26) { --drop-x: 32%; --fall-delay: 0.3s; --fall-duration: 4.0s; --drop-opacity: 0.53; --drop-size: 6.5px; }
.rain-layer-2 .rain-drop:nth-child(27) { --drop-x: 37%; --fall-delay: 1.2s; --fall-duration: 3.8s; --drop-opacity: 0.48; --drop-size: 5px; }
.rain-layer-2 .rain-drop:nth-child(28) { --drop-x: 43%; --fall-delay: 0.7s; --fall-duration: 4.3s; --drop-opacity: 0.57; --drop-size: 7.5px; }
.rain-layer-2 .rain-drop:nth-child(29) { --drop-x: 48%; --fall-delay: 1.6s; --fall-duration: 3.9s; --drop-opacity: 0.51; --drop-size: 6px; }
.rain-layer-2 .rain-drop:nth-child(30) { --drop-x: 54%; --fall-delay: 0.5s; --fall-duration: 4.1s; --drop-opacity: 0.55; --drop-size: 6.5px; }

.rain-layer-3 .rain-drop:nth-child(1) { --drop-x: 1%; --fall-delay: 0.1s; --fall-duration: 4.7s; --drop-opacity: 0.65; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(2) { --drop-x: 5%; --fall-delay: 1.3s; --fall-duration: 5.2s; --drop-opacity: 0.75; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(3) { --drop-x: 9%; --fall-delay: 0.7s; --fall-duration: 4.9s; --drop-opacity: 0.68; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(4) { --drop-x: 14%; --fall-delay: 1.9s; --fall-duration: 5.1s; --drop-opacity: 0.72; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(5) { --drop-x: 18%; --fall-delay: 0.4s; --fall-duration: 4.8s; --drop-opacity: 0.67; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(6) { --drop-x: 23%; --fall-delay: 1.6s; --fall-duration: 5.3s; --drop-opacity: 0.78; --drop-size: 9.5px; }
.rain-layer-3 .rain-drop:nth-child(7) { --drop-x: 27%; --fall-delay: 1.0s; --fall-duration: 5.0s; --drop-opacity: 0.70; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(8) { --drop-x: 32%; --fall-delay: 0.2s; --fall-duration: 4.7s; --drop-opacity: 0.66; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(9) { --drop-x: 36%; --fall-delay: 1.5s; --fall-duration: 5.1s; --drop-opacity: 0.74; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(10) { --drop-x: 41%; --fall-delay: 0.9s; --fall-duration: 4.9s; --drop-opacity: 0.69; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(11) { --drop-x: 45%; --fall-delay: 1.8s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(12) { --drop-x: 50%; --fall-delay: 0.3s; --fall-duration: 4.8s; --drop-opacity: 0.65; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(13) { --drop-x: 54%; --fall-delay: 1.2s; --fall-duration: 5.0s; --drop-opacity: 0.73; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(14) { --drop-x: 59%; --fall-delay: 0.6s; --fall-duration: 4.7s; --drop-opacity: 0.68; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(15) { --drop-x: 63%; --fall-delay: 1.7s; --fall-duration: 5.3s; --drop-opacity: 0.77; --drop-size: 9.5px; }
.rain-layer-3 .rain-drop:nth-child(16) { --drop-x: 68%; --fall-delay: 0.8s; --fall-duration: 4.9s; --drop-opacity: 0.71; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(17) { --drop-x: 72%; --fall-delay: 1.4s; --fall-duration: 5.1s; --drop-opacity: 0.75; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(18) { --drop-x: 77%; --fall-delay: 0.1s; --fall-duration: 4.8s; --drop-opacity: 0.64; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(19) { --drop-x: 81%; --fall-delay: 1.1s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(20) { --drop-x: 86%; --fall-delay: 0.5s; --fall-duration: 5.0s; --drop-opacity: 0.70; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(21) { --drop-x: 90%; --fall-delay: 1.8s; --fall-duration: 4.7s; --drop-opacity: 0.66; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(22) { --drop-x: 95%; --fall-delay: 0.9s; --fall-duration: 5.1s; --drop-opacity: 0.74; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(23) { --drop-x: 99%; --fall-delay: 0.2s; --fall-duration: 4.9s; --drop-opacity: 0.69; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(24) { --drop-x: 3%; --fall-delay: 1.6s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(25) { --drop-x: 7%; --fall-delay: 0.4s; --fall-duration: 4.8s; --drop-opacity: 0.65; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(26) { --drop-x: 12%; --fall-delay: 1.3s; --fall-duration: 5.0s; --drop-opacity: 0.73; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(27) { --drop-x: 17%; --fall-delay: 0.7s; --fall-duration: 4.7s; --drop-opacity: 0.68; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(28) { --drop-x: 21%; --fall-delay: 1.9s; --fall-duration: 5.3s; --drop-opacity: 0.77; --drop-size: 9.5px; }
.rain-layer-3 .rain-drop:nth-child(29) { --drop-x: 26%; --fall-delay: 1.0s; --fall-duration: 4.9s; --drop-opacity: 0.71; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(30) { --drop-x: 30%; --fall-delay: 0.3s; --fall-duration: 5.1s; --drop-opacity: 0.75; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(31) { --drop-x: 35%; --fall-delay: 1.5s; --fall-duration: 4.8s; --drop-opacity: 0.64; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(32) { --drop-x: 39%; --fall-delay: 0.8s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(33) { --drop-x: 44%; --fall-delay: 1.7s; --fall-duration: 5.0s; --drop-opacity: 0.70; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(34) { --drop-x: 48%; --fall-delay: 0.6s; --fall-duration: 4.7s; --drop-opacity: 0.66; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(35) { --drop-x: 53%; --fall-delay: 1.4s; --fall-duration: 5.1s; --drop-opacity: 0.74; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(36) { --drop-x: 57%; --fall-delay: 0.9s; --fall-duration: 4.9s; --drop-opacity: 0.69; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(37) { --drop-x: 62%; --fall-delay: 0.2s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(38) { --drop-x: 66%; --fall-delay: 1.6s; --fall-duration: 4.8s; --drop-opacity: 0.65; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(39) { --drop-x: 71%; --fall-delay: 1.1s; --fall-duration: 5.0s; --drop-opacity: 0.73; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(40) { --drop-x: 75%; --fall-delay: 0.5s; --fall-duration: 4.7s; --drop-opacity: 0.68; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(41) { --drop-x: 80%; --fall-delay: 1.8s; --fall-duration: 5.3s; --drop-opacity: 0.77; --drop-size: 9.5px; }
.rain-layer-3 .rain-drop:nth-child(42) { --drop-x: 84%; --fall-delay: 0.8s; --fall-duration: 4.9s; --drop-opacity: 0.71; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(43) { --drop-x: 89%; --fall-delay: 1.3s; --fall-duration: 5.1s; --drop-opacity: 0.75; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(44) { --drop-x: 93%; --fall-delay: 0.4s; --fall-duration: 4.8s; --drop-opacity: 0.64; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(45) { --drop-x: 97%; --fall-delay: 1.7s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
.rain-layer-3 .rain-drop:nth-child(46) { --drop-x: 0%; --fall-delay: 0.7s; --fall-duration: 5.0s; --drop-opacity: 0.70; --drop-size: 8px; }
.rain-layer-3 .rain-drop:nth-child(47) { --drop-x: 4%; --fall-delay: 1.2s; --fall-duration: 4.7s; --drop-opacity: 0.66; --drop-size: 7.5px; }
.rain-layer-3 .rain-drop:nth-child(48) { --drop-x: 8%; --fall-delay: 0.3s; --fall-duration: 5.1s; --drop-opacity: 0.74; --drop-size: 8.5px; }
.rain-layer-3 .rain-drop:nth-child(49) { --drop-x: 13%; --fall-delay: 1.5s; --fall-duration: 4.9s; --drop-opacity: 0.69; --drop-size: 7px; }
.rain-layer-3 .rain-drop:nth-child(50) { --drop-x: 19%; --fall-delay: 0.6s; --fall-duration: 5.2s; --drop-opacity: 0.76; --drop-size: 9px; }
</style>
