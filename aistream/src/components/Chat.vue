<template>
  <div class="chat-container">
    <div class="messages-container" ref="messagesContainer" @scroll="handleScroll">
      <div 
        v-for="(message, index) in messages" 
        :key="message.id"
        class="message-item"
        :class="message.type"
      >
        <div class="message-header">
          <span class="message-role">
            {{ message.type === 'user' ? '你' : 'AI' }}
          </span>
        </div>
        <div class="message-content">
          <template v-if="message.type === 'user'">
            {{ message.content }}
          </template>
          <template v-else>
            <MarkdownRenderer 
              :content="message.content" 
              :isStreaming="message.isStreaming"
            />
          </template>
        </div>
      </div>
    </div>
    
    <div class="input-container">
      <input
        v-model="userInput"
        @keyup.enter="sendMessage"
        placeholder="输入消息，按回车发送..."
        :disabled="isLoading"
        class="message-input"
      />
      <button
        @click="sendMessage"
        :disabled="isLoading || !userInput.trim()"
        class="send-button"
      >
        发送
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import MarkdownRenderer from './MarkdownRenderer.vue'
import { mockStreamResponse } from '../utils/mockData.js'

const messages = ref([])
const userInput = ref('')
const isLoading = ref(false)
const messagesContainer = ref(null)
let messageIdCounter = 1
let isAutoScrollEnabled = true

const isAtBottom = () => {
  if (!messagesContainer.value) return true
  const container = messagesContainer.value
  return container.scrollHeight - container.scrollTop - container.clientHeight < 100
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value && isAutoScrollEnabled) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const handleScroll = () => {
  isAutoScrollEnabled = isAtBottom()
}

const sendMessage = async () => {
  if (!userInput.value.trim() || isLoading.value) return
  
  const userContent = userInput.value.trim()
  userInput.value = ''
  
  isAutoScrollEnabled = true
  
  messages.value.push({
    id: messageIdCounter++,
    type: 'user',
    content: userContent
  })
  
  await scrollToBottom()
  
  isLoading.value = true
  
  const aiMessageId = messageIdCounter++
  messages.value.push({
    id: aiMessageId,
    type: 'ai',
    content: '',
    isStreaming: true
  })
  
  await scrollToBottom()
  
  try {
    for await (const chunk of mockStreamResponse(userContent)) {
      const aiMessage = messages.value.find(m => m.id === aiMessageId)
      if (aiMessage) {
        aiMessage.content += chunk
        await scrollToBottom()
      }
    }
  } finally {
    const aiMessage = messages.value.find(m => m.id === aiMessageId)
    if (aiMessage) {
      aiMessage.isStreaming = false
    }
    isLoading.value = false
    await scrollToBottom()
  }
}
</script>

<style scoped>
.chat-container {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: white;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.messages-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  scrollbar-width: thin;
  scrollbar-color: #667eea #f3f4f6;
}

.messages-container::-webkit-scrollbar {
  width: 6px;
}

.messages-container::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb {
  background-color: #667eea;
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background-color: #764ba2;
}

.message-item {
  display: flex;
  flex-direction: column;
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-item.user {
  align-items: flex-end;
}

.message-item.ai {
  align-items: flex-start;
}

.message-header {
  margin-bottom: 8px;
}

.message-role {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.message-content {
  max-width: 85%;
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.6;
  word-break: break-word;
}

.message-item.user .message-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-item.ai .message-content {
  background-color: #f8f9fa;
  color: #333;
  border-bottom-left-radius: 4px;
}

.input-container {
  flex-shrink: 0;
  display: flex;
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
  background-color: #f9fafb;
  gap: 12px;
}

.message-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.message-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.message-input:disabled {
  background-color: #e5e7eb;
  cursor: not-allowed;
}

.send-button {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.send-button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.send-button:active:not(:disabled) {
  transform: translateY(0);
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
