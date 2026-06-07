<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  send: [question: string]
}>()

const props = defineProps<{
  disabled?: boolean
}>()

const inputValue = ref('')

const handleSend = () => {
  if (!inputValue.value.trim() || props.disabled) return
  emit('send', inputValue.value)
  inputValue.value = ''
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    handleSend()
  }
}
</script>

<template>
  <div class="chat-input-container">
    <textarea
      v-model="inputValue"
      placeholder="输入消息..."
      :disabled="disabled"
      @keydown="handleKeydown"
      rows="1"
    ></textarea>
    <button
      class="send-button"
      :disabled="!inputValue.trim() || disabled"
      @click="handleSend"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.chat-input-container {
  display: flex;
  gap: 12px;
  align-items: stretch;
  width: 100%;
}

textarea {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 16px;
  resize: none;
  font-size: 15px;
  font-family: inherit;
  line-height: 1.5;
  transition: border-color 0.2s, box-shadow 0.2s;
  min-height: 44px;
  max-height: 150px;
}

textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

textarea:disabled {
  background: #f8f9fa;
  cursor: not-allowed;
}

.send-button {
  width: 44px;
  border: none;
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s, box-shadow 0.2s;
  flex-shrink: 0;
}

.send-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.send-button:active:not(:disabled) {
  transform: translateY(0);
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.send-button svg {
  width: 20px;
  height: 20px;
}

.hint {
  font-size: 12px;
  color: #999;
  text-align: center;
  margin-top: 8px;
}
</style>
