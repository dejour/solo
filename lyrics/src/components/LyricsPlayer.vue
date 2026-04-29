<template>
  <div class="player-container">
    <div class="cover-section">
      <img :src="songInfo.cover" alt="专辑封面" class="cover-image" :class="{ playing: isPlaying }" />
      <div class="song-info">
        <h2 class="song-title">{{ songInfo.title }}</h2>
        <p class="song-artist">{{ songInfo.artist }}</p>
      </div>
    </div>

    <div class="lyrics-container" ref="lyricsContainerRef">
      <div class="lyrics-list" ref="lyricsListRef">
        <div
          v-for="(line, index) in lyrics"
          :key="index"
          class="lyric-line"
          :class="{ active: currentIndex === index }"
          @click="seekToLyric(index)"
        >
          {{ line.text }}
        </div>
      </div>
    </div>

    <div class="controls-section">
      <div class="progress-container">
        <span class="time">{{ formatTime(currentTime) }}</span>
        <input
          type="range"
          class="progress-bar"
          min="0"
          :max="duration"
          :value="currentTime"
          @input="handleProgressInput"
          @change="handleProgressChange"
        />
        <span class="time">{{ formatTime(duration) }}</span>
      </div>

      <div class="controls">
        <button class="control-btn play-btn" @click="togglePlay">
          <svg v-if="!isPlaying" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted, watch, computed } from 'vue'

const songInfo = {
  title: '夜曲',
  artist: '周杰伦',
  cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20dark%20blue%20night%20sky%20city%20silhouette%20elegant%20minimalist&image_size=square_hd'
}

const lyrics = [
  { time: 0, text: '♪ 前奏开始 ♪' },
  { time: 3, text: '一群嗜血的蚂蚁' },
  { time: 6, text: '被腐肉所吸引' },
  { time: 9, text: '我面无表情 看孤独的风景' },
  { time: 13, text: '失去你 爱恨开始分明' },
  { time: 17, text: '失去你 还有什么事好关心' },
  { time: 21, text: '当鸽子不再象征和平' },
  { time: 25, text: '我终于被提醒' },
  { time: 28, text: '广场上喂食的是秃鹰' },
  { time: 32, text: '我用漂亮的押韵' },
  { time: 36, text: '形容被掠夺一空的爱情' },
  { time: 40, text: '啊 乌云开始遮蔽' },
  { time: 44, text: '夜色不干净' },
  { time: 48, text: '公园里 葬礼的回音' },
  { time: 52, text: '在漫天飞行' },
  { time: 56, text: '送你的 白色玫瑰' },
  { time: 60, text: '在纯黑的环境凋零' },
  { time: 64, text: '乌鸦在树枝上诡异的很安静' },
  { time: 68, text: '静静听 我黑色的大衣' },
  { time: 72, text: '想温暖你 日渐冰冷的回忆' },
  { time: 76, text: '走过的 走过的 生命' },
  { time: 80, text: '啊 四周弥漫雾气' },
  { time: 84, text: '我在空旷的墓地' },
  { time: 88, text: '老去后还爱你' },
  { time: 92, text: '为你弹奏萧邦的夜曲' },
  { time: 96, text: '纪念我死去的爱情' },
  { time: 100, text: '跟夜风一样的声音' },
  { time: 104, text: '心碎的很好听' },
  { time: 108, text: '手在键盘敲很轻' },
  { time: 112, text: '我给的思念很小心' },
  { time: 116, text: '你埋葬的地方叫幽冥' },
  { time: 120, text: '为你弹奏萧邦的夜曲' },
  { time: 124, text: '纪念我死去的爱情' },
  { time: 128, text: '而我为你隐姓埋名' },
  { time: 132, text: '在月光下弹琴' },
  { time: 136, text: '对你心跳的感应' },
  { time: 140, text: '还是如此温热亲近' },
  { time: 144, text: '怀念你那鲜红的唇印' },
  { time: 148, text: '♪ 间奏 ♪' },
  { time: 155, text: '一群嗜血的蚂蚁' },
  { time: 159, text: '被腐肉所吸引' },
  { time: 163, text: '我面无表情 看孤独的风景' },
  { time: 167, text: '失去你 爱恨开始分明' },
  { time: 171, text: '失去你 还有什么事好关心' },
  { time: 175, text: '当鸽子不再象征和平' },
  { time: 179, text: '我终于被提醒' },
  { time: 183, text: '广场上喂食的是秃鹰' },
  { time: 187, text: '我用漂亮的押韵' },
  { time: 191, text: '形容被掠夺一空的爱情' },
  { time: 195, text: '啊 乌云开始遮蔽' },
  { time: 199, text: '夜色不干净' },
  { time: 203, text: '公园里 葬礼的回音' },
  { time: 207, text: '在漫天飞行' },
  { time: 211, text: '送你的 白色玫瑰' },
  { time: 215, text: '在纯黑的环境凋零' },
  { time: 219, text: '乌鸦在树枝上诡异的很安静' },
  { time: 223, text: '静静听 我黑色的大衣' },
  { time: 227, text: '想温暖你 日渐冰冷的回忆' },
  { time: 231, text: '走过的 走过的 生命' },
  { time: 235, text: '啊 四周弥漫雾气' },
  { time: 239, text: '我在空旷的墓地' },
  { time: 243, text: '老去后还爱你' },
  { time: 247, text: '为你弹奏萧邦的夜曲' },
  { time: 251, text: '纪念我死去的爱情' },
  { time: 255, text: '跟夜风一样的声音' },
  { time: 259, text: '心碎的很好听' },
  { time: 263, text: '手在键盘敲很轻' },
  { time: 267, text: '我给的思念很小心' },
  { time: 271, text: '你埋葬的地方叫幽冥' },
  { time: 275, text: '为你弹奏萧邦的夜曲' },
  { time: 279, text: '纪念我死去的爱情' },
  { time: 283, text: '而我为你隐姓埋名' },
  { time: 287, text: '在月光下弹琴' },
  { time: 291, text: '对你心跳的感应' },
  { time: 295, text: '还是如此温热亲近' },
  { time: 299, text: '怀念你那鲜红的唇印' },
  { time: 305, text: '♪ 结束 ♪' }
]

const lyricsContainerRef = ref(null)
const lyricsListRef = ref(null)

const isPlaying = ref(false)
const currentTime = ref(0)
const isSeeking = ref(false)
const tempSeekTime = ref(0)

const duration = computed(() => {
  if (lyrics.length === 0) return 0
  return Math.max(lyrics[lyrics.length - 1].time, 310)
})

const currentIndex = computed(() => {
  const time = isSeeking.value ? tempSeekTime.value : currentTime.value
  for (let i = lyrics.length - 1; i >= 0; i--) {
    if (time >= lyrics[i].time) {
      return i
    }
  }
  return 0
})

let playInterval = null

const updateCurrentTime = () => {
  if (isPlaying.value && !isSeeking.value) {
    currentTime.value += 0.1
    if (currentTime.value >= duration.value) {
      isPlaying.value = false
      if (playInterval) {
        clearInterval(playInterval)
        playInterval = null
      }
    }
  }
}

const togglePlay = () => {
  if (currentTime.value >= duration.value) {
    currentTime.value = 0
  }
  
  isPlaying.value = !isPlaying.value
  
  if (isPlaying.value) {
    if (playInterval) {
      clearInterval(playInterval)
    }
    playInterval = setInterval(updateCurrentTime, 100)
  } else {
    if (playInterval) {
      clearInterval(playInterval)
      playInterval = null
    }
  }
}

const scrollToCurrentLyric = () => {
  if (!lyricsListRef.value) return
  
  const activeElement = lyricsListRef.value.querySelector('.lyric-line.active')
  if (activeElement && lyricsContainerRef.value) {
    const containerHeight = lyricsContainerRef.value.clientHeight
    const activeTop = activeElement.offsetTop
    const activeHeight = activeElement.offsetHeight
    
    const scrollTop = activeTop - containerHeight / 2 + activeHeight / 2
    lyricsContainerRef.value.scrollTo({
      top: scrollTop,
      behavior: isSeeking.value ? 'auto' : 'smooth'
    })
  }
}

watch(currentIndex, () => {
  scrollToCurrentLyric()
})

const handleProgressInput = (e) => {
  isSeeking.value = true
  tempSeekTime.value = parseFloat(e.target.value)
}

const handleProgressChange = (e) => {
  const time = parseFloat(e.target.value)
  currentTime.value = time
  tempSeekTime.value = time
  isSeeking.value = false
  
  scrollToCurrentLyric()
}

const seekToLyric = (index) => {
  if (index >= 0 && index < lyrics.length) {
    currentTime.value = lyrics[index].time
    tempSeekTime.value = lyrics[index].time
    scrollToCurrentLyric()
  }
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

onUnmounted(() => {
  if (playInterval) {
    clearInterval(playInterval)
    playInterval = null
  }
})
</script>

<style scoped>
.player-container {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.cover-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 24px;
}

.cover-image {
  width: 200px;
  height: 200px;
  border-radius: 16px;
  object-fit: cover;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.cover-image.playing {
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.song-info {
  text-align: center;
  margin-top: 20px;
}

.song-title {
  font-size: 24px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
}

.song-artist {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
}

.lyrics-container {
  height: 280px;
  overflow-y: hidden;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.2);
  position: relative;
  margin-bottom: 24px;
}

.lyrics-container::before,
.lyrics-container::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 60px;
  pointer-events: none;
  z-index: 1;
}

.lyrics-container::before {
  top: 0;
  background: linear-gradient(180deg, rgba(26, 26, 46, 0.9) 0%, transparent 100%);
}

.lyrics-container::after {
  bottom: 0;
  background: linear-gradient(0deg, rgba(26, 26, 46, 0.9) 0%, transparent 100%);
}

.lyrics-list {
  padding: 140px 20px;
}

.lyric-line {
  text-align: center;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.4);
  padding: 16px 0;
  line-height: 1.5;
  transition: all 0.3s ease;
  cursor: pointer;
}

.lyric-line:hover {
  color: rgba(255, 255, 255, 0.6);
}

.lyric-line.active {
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  transform: scale(1.05);
  text-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
}

.controls-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  min-width: 40px;
  text-align: center;
}

.progress-bar {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
}

.progress-bar::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;
}

.progress-bar::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.progress-bar::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.controls {
  display: flex;
  justify-content: center;
  align-items: center;
}

.control-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.control-btn:hover {
  transform: scale(1.1);
}

.control-btn:active {
  transform: scale(0.95);
}

.play-btn {
  width: 72px;
  height: 72px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
}

.play-btn svg {
  width: 28px;
  height: 28px;
  fill: #ffffff;
  margin-left: 4px;
}

.play-btn svg:first-child {
  margin-left: 4px;
}

.play-btn svg:last-child {
  margin-left: 0;
}
</style>
