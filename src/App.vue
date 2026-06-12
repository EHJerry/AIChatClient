<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import ChatMessage from './components/ChatMessage.vue'
import ChatInput from './components/ChatInput.vue'
import ModelSelector from './components/ModelSelector.vue'
import type { Message } from './types'
import { EncryptUtil } from './utils/encrypt'

// API基础地址，从环境变量获取
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090'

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
const botName = ref<string>('AI助手')
const userAvatar = ref<string>('👤')
const showUserProfileModal = ref(false)
const showBotProfileModal = ref(false)
const showLoginModal = ref(true)

const userProfile = ref({
  nickname: '用户'
})

const loginForm = ref({
  username: '',
  password: ''
})

const rememberMe = ref(false)
const isLoggingIn = ref(false)
const loginError = ref('')

const isRegisterMode = ref(false)
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: ''
})
const isRegistering = ref(false)
const registerError = ref('')

const loadRememberedUser = () => {
  const remembered = localStorage.getItem('rememberedUser')
  if (remembered) {
    try {
      const data = JSON.parse(remembered)
      // 只加载用户名，不加载密码（安全考虑）
      loginForm.value.username = data.username || ''
      loginForm.value.password = ''
      rememberMe.value = true
    } catch (e) {
      console.error('Failed to load remembered user:', e)
    }
  }
}

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    loginError.value = '请输入用户名和密码'
    return
  }
  
  isLoggingIn.value = true
  loginError.value = ''
  
  try {
    // 前端先对密码进行SHA-256哈希预处理，减少敏感信息暴露
    const hashedPassword = await EncryptUtil.sha256(loginForm.value.password)
    
    const response = await fetch(`${API_BASE_URL}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: loginForm.value.username,
        password: hashedPassword
      })
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showLoginModal.value = false
      localStorage.setItem('user', JSON.stringify(data.user))
      if (data.user?.nickname) {
        userProfile.value.nickname = data.user.nickname
      }
      if (data.user?.avatar) {
        userAvatar.value = data.user.avatar
      }
      
      if (rememberMe.value) {
        // 只记住用户名，不存储密码（安全考虑）
        localStorage.setItem('rememberedUser', JSON.stringify({
          username: loginForm.value.username
        }))
      } else {
        localStorage.removeItem('rememberedUser')
      }
    } else {
      loginError.value = data.message || '登录失败'
    }
  } catch (error) {
    loginError.value = '网络连接失败，请稍后重试'
  } finally {
    isLoggingIn.value = false
  }
}

const handleRegister = async () => {
  if (!registerForm.value.username) {
    registerError.value = '请输入用户名'
    return
  }
  
  if (!registerForm.value.password) {
    registerError.value = '请输入密码'
    return
  }
  
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    registerError.value = '两次输入的密码不一致'
    return
  }
  
  isRegistering.value = true
  registerError.value = ''
  
  // 点击注册时验证用户名是否可用
  try {
    const checkResponse = await fetch(`${API_BASE_URL}/api/check-username?username=${encodeURIComponent(registerForm.value.username)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    const checkData = await checkResponse.json()
    
    if (!checkData.available) {
      isRegistering.value = false
      registerError.value = '用户名已存在'
      return
    }
  } catch (error) {
    isRegistering.value = false
    registerError.value = '用户名验证失败，请稍后重试'
    return
  }
  
  try {
    // 前端先对密码进行SHA-256哈希预处理，减少敏感信息暴露
    const hashedPassword = await EncryptUtil.sha256(registerForm.value.password)
    
    const response = await fetch(`${API_BASE_URL}/api/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: registerForm.value.username,
        password: hashedPassword
      })
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      isRegisterMode.value = false
      loginForm.value.username = registerForm.value.username
      loginForm.value.password = ''
      loginError.value = '注册成功，请登录'
    } else {
      registerError.value = data.message || '注册失败'
    }
  } catch (error) {
    console.error('注册错误:', error)
    registerError.value = '网络连接失败，请稍后重试'
  } finally {
    isRegistering.value = false
  }
}

const toggleRegisterMode = () => {
  isRegisterMode.value = !isRegisterMode.value
  registerError.value = ''
  loginError.value = ''
}

const avatarEmojis = ['🤖', '💬', '💡', '🔮', '🎨', '📊', '🛸', '🤯', '👤', '👨', '👩', '👨‍💻', '👩‍🔬', '🧑‍🎨', '🧑‍💼', '👽']

const handleAvatarUpload = (event: Event, setAvatar: (value: string) => void) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      setAvatar(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }
}

const saveUserProfile = () => {
  showUserProfileModal.value = false
}

const saveBotProfile = () => {
  showBotProfileModal.value = false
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
    const response = await fetch(`${API_BASE_URL}/v1/chat`, {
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
  loadRememberedUser()
  
  const welcomeMessage: Message = {
    id: '1',
    type: 'bot',
    content: `你好！我是 ${botName.value}，有什么可以帮助你的吗？`,
    timestamp: new Date().toLocaleTimeString('zh-CN'),
    avatar: botAvatar.value
  }
  messages.value.push(welcomeMessage)
})
</script>

<template>
  <div class="app-container">
    <div v-if="showLoginModal" class="login-overlay">
      <div class="login-modal">
        <div class="login-header">
          <img src="/eh-logo.svg" alt="EH - Everyone Happy" class="product-logo" />
          <h2>{{ isRegisterMode ? '创建账号' : '欢迎回来' }}</h2>
          <p>{{ isRegisterMode ? '请注册新账号' : '请登录您的账号' }}</p>
        </div>
        
        <div class="login-form">
          <template v-if="isRegisterMode">
            <div class="form-group">
              <label>用户名</label>
              <input 
                v-model="registerForm.username" 
                type="text" 
                placeholder="请输入用户名"
                @keyup.enter="handleRegister"
              />
            </div>
            
            <div class="form-group">
              <label>密码</label>
              <input 
                v-model="registerForm.password" 
                type="password" 
                placeholder="请输入密码"
                @keyup.enter="handleRegister"
              />
            </div>
            
            <div class="form-group">
              <label>确认密码</label>
              <input 
                v-model="registerForm.confirmPassword" 
                type="password" 
                placeholder="请再次输入密码"
                @keyup.enter="handleRegister"
              />
            </div>
            
            <div v-if="registerError" class="error-message">{{ registerError }}</div>
            
            <button 
              class="login-btn" 
              @click="handleRegister"
              :disabled="isRegistering"
            >
              <span v-if="isRegistering" class="spinner-small"></span>
              {{ isRegistering ? '注册中...' : '注册' }}
            </button>
          </template>
          
          <template v-else>
            <div class="form-group">
              <label>用户名</label>
              <input 
                v-model="loginForm.username" 
                type="text" 
                placeholder="请输入用户名"
                @keyup.enter="handleLogin"
              />
            </div>
            
            <div class="form-group">
              <label>密码</label>
              <input 
                v-model="loginForm.password" 
                type="password" 
                placeholder="请输入密码"
                @keyup.enter="handleLogin"
              />
            </div>
            
            <label class="remember-me">
              <input 
                v-model="rememberMe" 
                type="checkbox" 
              />
              <span>记住我</span>
            </label>
            
            <div v-if="loginError" class="error-message">{{ loginError }}</div>
            
            <button 
              class="login-btn" 
              @click="handleLogin"
              :disabled="isLoggingIn"
            >
              <span v-if="isLoggingIn" class="spinner-small"></span>
              {{ isLoggingIn ? '登录中...' : '登录' }}
            </button>
          </template>
          
          <div class="login-switch">
            <span>{{ isRegisterMode ? '已有账号？' : '还没有账号？' }}</span>
            <button class="switch-btn" @click="toggleRegisterMode">
              {{ isRegisterMode ? '立即登录' : '立即注册' }}
            </button>
          </div>
          
          <div v-if="!isRegisterMode" class="login-tips">
            <p>测试账号：admin / 123456</p>
          </div>
        </div>
      </div>
    </div>
    
    <div v-show="!showLoginModal" class="chat-container">
      <div ref="chatContainer" class="chat-messages">
      <ChatMessage
        v-for="message in messages"
        :key="message.id"
        :message="message"
        :bot-name="botName"
        :user-name="userProfile.nickname"
        @click-bot-avatar="showBotProfileModal = true"
        @click-user-avatar="showUserProfileModal = true"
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

    <div v-if="showUserProfileModal" class="modal-overlay" @click.self="showUserProfileModal = false">
      <div class="profile-modal">
        <div class="modal-header">
          <h3>编辑资料</h3>
          <button class="close-btn" @click="showUserProfileModal = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="avatar-section">
            <label class="avatar-upload-label">
              <div class="avatar-preview-wrapper">
                <img 
                  v-if="userAvatar.startsWith('data:image/') || userAvatar.startsWith('http')" 
                  :src="userAvatar" 
                  alt="Avatar" 
                  class="avatar-preview" 
                />
                <span v-else class="avatar-preview-emoji">{{ userAvatar }}</span>
                <div class="upload-overlay">
                  <span class="upload-icon">📷</span>
                </div>
              </div>
              <input 
                type="file" 
                accept="image/*" 
                class="avatar-file-input" 
                @change="(e) => handleAvatarUpload(e, (v) => userAvatar = v)" 
              />
            </label>
          </div>

          <div class="emoji-presets">
            <span class="preset-label">常用头像:</span>
            <div class="preset-grid">
              <button 
                v-for="emoji in avatarEmojis" 
                :key="emoji"
                class="emoji-btn"
                :class="{ active: userAvatar === emoji }"
                @click="userAvatar = emoji"
              >
                {{ emoji }}
              </button>
            </div>
          </div>

          <div class="form-row">
            <label class="form-label">昵称</label>
            <div class="form-input-wrapper">
              <input 
                v-model="userProfile.nickname" 
                type="text" 
                class="form-input"
                placeholder="请输入昵称"
                maxlength="36"
              />
              <span class="input-length">{{ userProfile.nickname.length }}/36</span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-cancel" @click="showUserProfileModal = false">取消</button>
          <button class="btn btn-save" @click="saveUserProfile">保存</button>
        </div>
      </div>
    </div>

    <div v-if="showBotProfileModal" class="modal-overlay" @click.self="showBotProfileModal = false">
      <div class="profile-modal">
        <div class="modal-header">
          <h3>设置AI信息</h3>
          <button class="close-btn" @click="showBotProfileModal = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="avatar-section">
            <label class="avatar-upload-label">
              <div class="avatar-preview-wrapper">
                <img 
                  v-if="botAvatar.startsWith('data:image/') || botAvatar.startsWith('http')" 
                  :src="botAvatar" 
                  alt="Bot Avatar" 
                  class="avatar-preview" 
                />
                <span v-else class="avatar-preview-emoji">{{ botAvatar }}</span>
                <div class="upload-overlay">
                  <span class="upload-icon">📷</span>
                </div>
              </div>
              <input 
                type="file" 
                accept="image/*" 
                class="avatar-file-input" 
                @change="(e) => handleAvatarUpload(e, (v) => botAvatar = v)" 
              />
            </label>
          </div>

          <div class="emoji-presets">
            <span class="preset-label">常用头像:</span>
            <div class="preset-grid">
              <button 
                v-for="emoji in avatarEmojis" 
                :key="emoji"
                class="emoji-btn"
                :class="{ active: botAvatar === emoji }"
                @click="botAvatar = emoji"
              >
                {{ emoji }}
              </button>
            </div>
          </div>

          <div class="form-row">
            <label class="form-label">AI名称</label>
            <div class="form-input-wrapper">
              <input 
                v-model="botName" 
                type="text" 
                class="form-input"
                placeholder="请输入AI名称"
                maxlength="36"
              />
              <span class="input-length">{{ botName.length }}/36</span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-cancel" @click="showBotProfileModal = false">取消</button>
          <button class="btn btn-save" @click="saveBotProfile">保存</button>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  z-index: 1000;
}

.login-modal {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  width: 100%;
  max-width: 400px;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.product-logo {
  width: 100px;
  height: 100px;
  margin-bottom: 16px;
}

.login-header h2 {
  font-size: 24px;
  margin: 0 0 8px 0;
  color: #333;
}

.login-header p {
  margin: 0;
  color: #666;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-group input {
  padding: 12px 16px;
  border: 1px solid #e9ecef;
  border-radius: 10px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.username-status {
  font-size: 12px;
  margin-top: 4px;
  min-height: 18px;
}

.username-status .checking {
  color: #999;
}

.username-status .available {
  color: #27ae60;
}

.username-status .unavailable {
  color: #e74c3c;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
}

.remember-me input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #667eea;
}

.error-message {
  color: #e74c3c;
  font-size: 13px;
  text-align: center;
}

.login-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  transition: opacity 0.2s;
}

.login-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner-small {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.login-switch {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.login-switch span {
  font-size: 14px;
  color: #666;
}

.switch-btn {
  background: none;
  border: none;
  color: #667eea;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s;
}

.switch-btn:hover {
  color: #764ba2;
}

.login-tips {
  text-align: center;
  margin-top: 8px;
}

.login-tips p {
  margin: 0;
  font-size: 12px;
  color: #999;
}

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

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.profile-modal {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  line-height: 1;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #666;
}

.modal-body {
  padding: 20px;
}

.avatar-section {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.avatar-upload-label {
  cursor: pointer;
}

.avatar-preview-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #e9ecef;
  transition: border-color 0.2s;
}

.avatar-preview-wrapper:hover {
  border-color: #667eea;
}

.avatar-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-preview-emoji {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 50px;
  background: #f8f9fa;
}

.upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-preview-wrapper:hover .upload-overlay {
  opacity: 1;
}

.upload-icon {
  font-size: 32px;
}

.avatar-file-input {
  display: none;
}

.emoji-presets {
  margin-top: 10px;
}

.preset-label {
  font-size: 13px;
  color: #666;
  margin-bottom: 10px;
  display: block;
}

.preset-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.emoji-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid #ddd;
  background: white;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.emoji-btn:hover {
  border-color: #667eea;
}

.emoji-btn.active {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.form-row {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.form-input-wrapper {
  position: relative;
}

.form-input {
  width: 100%;
  padding: 10px 48px 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
}

.input-length {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #999;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #e9ecef;
  background: #fafafa;
  border-bottom-left-radius: 16px;
  border-bottom-right-radius: 16px;
}

.btn {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e8e8e8;
}

.btn-save {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-save:hover {
  opacity: 0.9;
}
</style>
