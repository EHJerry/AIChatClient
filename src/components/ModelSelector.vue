<script setup lang="ts">import { ref } from 'vue';
interface Model {
 type: string;
 name: string;
 label: string;
}
const props = defineProps<{
 model: Model;
 models: Model[];
}>();
const emit = defineEmits<{
 'update:model': [
 value: Model
 ];
}>();
const isOpen = ref(false);
const selectedModel = ref(props.model);
const toggleDropdown = () => {
 isOpen.value = !isOpen.value;
};
const selectModel = (model: Model) => {
 selectedModel.value = model;
 emit('update:model', model);
 isOpen.value = false;
};
const handleClickOutside = (event: MouseEvent) => {
 const target = event.target as HTMLElement;
 if (!target.closest('.model-selector-wrapper')) {
 isOpen.value = false;
 }
};
if (typeof window !== 'undefined') {
 window.addEventListener('click', handleClickOutside);
}
</script>

<template>
  <div class="model-selector-wrapper">
    <button 
      class="model-selector" 
      @click.stop="toggleDropdown"
    >
      <span class="model-label">{{ selectedModel.label }}</span>
      <svg class="dropdown-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
    
    <div v-if="isOpen" class="dropdown-menu">
      <button
        v-for="model in models"
        :key="model.name"
        class="dropdown-item"
        :class="{ active: selectedModel.name === model.name }"
        @click.stop="selectModel(model)"
      >
        {{ model.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.model-selector-wrapper {
  position: relative;
  flex-shrink: 0;
}

.model-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 16px;
  background: white;
  color: #333;
  font-size: 15px;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  min-width: 150px;
  gap: 8px;
}

.model-selector:hover {
  border-color: #667eea;
}

.model-selector:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.model-label {
  flex: 1;
  text-align: left;
}

.dropdown-arrow {
  width: 18px;
  height: 18px;
  color: #666;
  transition: transform 0.2s;
  flex-shrink: 0;
}

.model-selector-wrapper:has(.dropdown-menu) .dropdown-arrow {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  bottom: calc(100% + 4px);
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  z-index: 100;
  overflow: hidden;
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 10px 16px;
  border: none;
  background: transparent;
  color: #333;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.dropdown-item.active {
  background: #f0f0ff;
  color: #667eea;
}
</style>
