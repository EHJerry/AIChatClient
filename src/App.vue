<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import ChatMessage from './components/ChatMessage.vue'
import ChatInput from './components/ChatInput.vue'
import ModelSelector from './components/ModelSelector.vue'
import type { Message } from './types'

interface Model {
  type: string
  name: string
  label: string
}

const models = ref<Model[]>([
  { type: 'minimax', name: 'MiniMax-M3', label: 'MiniMax-M3' },
  { type: 'minimax', name: 'MiniMax-M2.7', label: 'MiniMax-M2.7' }
])

const selectedModel = ref<Model>(models.value[0])

const messages = ref<Message[]>([])
const isLoading = ref(false)
const chatContainer = ref<HTMLElement | null>(null)

const botAvatar = ref<string>('🤖')
const userAvatar = ref<string>('👤')
const showSettings = ref(false)

const handleFileUpload = (event: Event, avatarRef: { value: string }) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      avatarRef.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

const handleSend = async (question: string) => {
  if (!question.trim() || isLoading.value) return

  const userMessage: Message = {
    id: Date.now().toString(),
    type: 'user',
    content: question.trim(),
    timestamp: new Date().toLocaleTimeString('zh-CN'),
    avatar: userAvatar.value
  }
  messages.value.push(userMessage)
  isLoading.value = true
  await scrollToBottom()

  try {
    const response = await fetch('http://localhost:8091/v1/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        modelType: selectedModel.value.type,
        modelName: selectedModel.value.name,
        question: question.trim()
      })
    })

    const data = await response.json()
    
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: data.answer || data.response || '暂无响应',
      timestamp: new Date().toLocaleTimeString('zh-CN'),
      avatar: botAvatar.value
    }
    messages.value.push(botMessage)
  } catch (error) {
    const errorMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: `请求失败: ${(error as Error).message}`,
      timestamp: new Date().toLocaleTimeString('zh-CN'),
      avatar: botAvatar.value
    }
    messages.value.push(errorMessage)
  } finally {
    isLoading.value = false
    await scrollToBottom()
  }
}

onMounted(() => {
  const welcomeMessage: Message = {
    id: '1',
    type: 'bot',
    content: '你好！我是 MiniMax-M3 智能助手，有什么可以帮助你的吗？',
    timestamp: new Date().toLocaleTimeString('zh-CN'),
    avatar: botAvatar.value
  }
  messages.value.push(welcomeMessage)
})
</script>

<template>
  <div class="chat-container">
    <div class="chat-header">
      <h1>AI Chat</h1>
      <button class="settings-btn" @click="showSettings = !showSettings">⚙️</button>
    </div>
    
    <div v-if="showSettings" class="settings-panel">
      <h3>头像设置</h3>
      <div class="settings-row">
        <label>用户头像:</label>
        <input 
          v-model="userAvatar" 
          type="text" 
          placeholder="输入 emoji、URL 或上传图片"
          class="avatar-input"
        />
        <label class="upload-btn" for="user-avatar-upload">📁</label>
        <input id="user-avatar-upload" type="file" accept="image/*" class="hidden-file-input" @change="handleFileUpload($event, userAvatar)" />
      </div>
      <div class="settings-row">
        <label>模型头像:</label>
        <input 
          v-model="botAvatar" 
          type="text" 
          placeholder="输入 emoji、URL 或上传图片"
          class="avatar-input"
        />
        <input id="bot-avatar-upload" type="file" accept="image/*" class="hidden-file-input" @change="handleFileUpload($event, botAvatar)" />
        <label class="upload-btn" for="bot-avatar-upload">📁</label>
      </div>
    </div>
    
    <div ref="chatContainer" class="chat-messages">
      <ChatMessage
        v-for="message in messages"
        :key="message.id"
        :message="message"
      />
      
      <div v-if="isLoading" class="loading-indicator">
        <div class="spinner"></div>
        <span>正在思考中...</span>
      </div>
    </div>
    
    <div class="chat-footer">
      <ModelSelector 
        :model="selectedModel" 
        :models="models" 
        @update:model="selectedModel = $event" 
      />
      <div class="input-wrapper">
        <ChatInput @send="handleSend" :disabled="isLoading" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-container {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow-x: hidden;
  overflow-y: visible;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 40px);
  max-height: 700px;
}

.chat-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  text-align: center;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-header h1 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 5px;
}

.settings-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.settings-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.settings-panel {
  background: #f8f9fa;
  padding: 16px 20px;
  border-bottom: 1px solid #e9ecef;
}

.settings-panel h3 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #666;
}

.settings-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.settings-row:last-child {
  margin-bottom: 0;
}

.settings-row label {
  font-size: 13px;
  color: #555;
  width: 70px;
  flex-shrink: 0;
}

.avatar-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  background: white;
}

.hidden-file-input {
  display: none;
}

.upload-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}

.upload-btn:hover {
  background: #f0f0f0;
  border-color: #667eea;
}

.chat-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 20px;
  background: white;
  border-top: 1px solid #e9ecef;
}

.input-wrapper {
  flex: 1;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
}

.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #667eea;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: 10px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-indicator span {
  color: #667eea;
  font-size: 14px;
}
</style>
