<template>
  <div class="live-container">
    <HeartRain>
      <div class="live-content">
        <div class="live-video">
          <div class="video-placeholder">
            <span>直播画面区域</span>
            <p class="hint">点击屏幕任意位置点赞</p>
          </div>
        </div>
        
        <div class="live-controls">
          <div class="info-section">
            <div class="avatar"></div>
            <div class="room-info">
              <div class="room-name">直播间标题</div>
              <div class="viewer-count">{{ viewerCount }} 人在观看</div>
            </div>
          </div>
          
          <div class="action-section">
            <button class="follow-btn" @click="handleFollow">
              {{ isFollowed ? '已关注' : '+ 关注' }}
            </button>
            
            <div class="like-wrapper" @click="handleLikeClick">
              <div class="like-icon" :class="{ liked: isLiked }">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
              <span class="like-count">{{ formatCount(likeCount) }}</span>
            </div>
            
            <button class="gift-btn">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/>
              </svg>
            </button>
            
            <button class="share-btn">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="chat-area">
          <div class="chat-messages">
            <div class="message" v-for="msg in messages" :key="msg.id">
              <span class="username">{{ msg.username }}: </span>
              <span class="content">{{ msg.content }}</span>
            </div>
          </div>
          
          <div class="chat-input-area">
            <input 
              type="text" 
              class="chat-input" 
              placeholder="说点什么..." 
              v-model="inputMessage"
              @keyup.enter="sendMessage"
            />
            <button class="send-btn" @click="sendMessage">发送</button>
          </div>
        </div>
      </div>
    </HeartRain>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import HeartRain from './components/HeartRain.vue'

const viewerCount = ref(12345)
const likeCount = ref(88888)
const isFollowed = ref(false)
const isLiked = ref(false)
const inputMessage = ref('')
const messages = ref([
  { id: 1, username: '用户1', content: '主播好厉害！' },
  { id: 2, username: '用户2', content: '666666' },
  { id: 3, username: '用户3', content: '太精彩了！' }
])
let messageId = 4

function handleFollow() {
  isFollowed.value = !isFollowed.value
}

function handleLikeClick(event) {
  isLiked.value = true
  likeCount.value += 1
  setTimeout(() => {
    isLiked.value = false
  }, 300)
}

function sendMessage() {
  if (inputMessage.value.trim()) {
    messages.value.push({
      id: messageId++,
      username: '我',
      content: inputMessage.value.trim()
    })
    inputMessage.value = ''
  }
}

function formatCount(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toString()
}
</script>

<style scoped>
.live-container {
  width: 100%;
  height: 100%;
  background: #000;
}

.live-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.live-video {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: rgba(255, 255, 255, 0.8);
}

.video-placeholder span {
  font-size: 24px;
  font-weight: 600;
}

.hint {
  font-size: 14px;
  margin-top: 16px;
  background: rgba(0, 0, 0, 0.3);
  padding: 8px 16px;
  border-radius: 20px;
}

.live-controls {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background: linear-gradient(to bottom, rgba(0,0,0,0.5), transparent);
}

.info-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.room-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.room-name {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

.viewer-count {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.action-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.follow-btn {
  padding: 8px 20px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.follow-btn:hover {
  transform: scale(1.05);
}

.like-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  user-select: none;
}

.like-icon {
  width: 40px;
  height: 40px;
  color: #fff;
  transition: transform 0.2s;
}

.like-icon.liked {
  color: #ff6b6b;
  transform: scale(1.3);
}

.like-count {
  color: #fff;
  font-size: 12px;
}

.gift-btn, .share-btn {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.gift-btn:hover, .share-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

.gift-btn svg, .share-btn svg {
  width: 22px;
  height: 22px;
}

.chat-area {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
}

.chat-messages {
  margin-bottom: 12px;
  max-height: 120px;
  overflow-y: auto;
}

.chat-messages::-webkit-scrollbar {
  width: 4px;
}

.chat-messages::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
}

.message {
  color: #fff;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 4px;
}

.username {
  color: #f093fb;
  font-weight: 500;
}

.content {
  color: rgba(255, 255, 255, 0.9);
}

.chat-input-area {
  display: flex;
  gap: 12px;
  align-items: center;
}

.chat-input {
  flex: 1;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  outline: none;
}

.chat-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.send-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.send-btn:hover {
  transform: scale(1.05);
}
</style>
