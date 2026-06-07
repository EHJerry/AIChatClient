<script setup lang="ts">
import type { Message } from '../types'

defineProps<{
  message: Message
}>()

const isUrl = (str: string | undefined): boolean => {
  if (!str) return false
  return /^(https?:\/\/|data:image\/)/i.test(str)
}
</script>

<template>
  <div :class="['message', `message-${message.type}`]">
    <div v-if="message.type === 'bot'" class="avatar">
      <img v-if="isUrl(message.avatar)" :src="message.avatar" alt="Bot Avatar" class="avatar-img" />
      <span v-else>{{ message.avatar || '🤖' }}</span>
    </div>
    <div class="message-content">
      <div class="message-text">{{ message.content }}</div>
      <div class="message-time">{{ message.timestamp }}</div>
    </div>
    <div v-if="message.type === 'user'" class="avatar">
      <img v-if="isUrl(message.avatar)" :src="message.avatar" alt="User Avatar" class="avatar-img" />
      <span v-else>{{ message.avatar || '👤' }}</span>
    </div>
  </div>
</template>

<style scoped>
.message {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  animation: slideIn 0.3s ease;
  width: 100%;
}

.message-user {
  justify-content: flex-end;
}

.message-bot {
  justify-content: flex-start;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-user .avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.message-bot .avatar {
  background: #e9ecef;
}

.message-content {
  max-width: 70%;
}

.message-text {
  padding: 12px 16px;
  border-radius: 16px;
  line-height: 1.6;
  font-size: 15px;
}

.message-user .message-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-bot .message-text {
  background: white;
  color: #333;
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  padding: 0 4px;
}

.message-user .message-time {
  text-align: right;
}
</style>
