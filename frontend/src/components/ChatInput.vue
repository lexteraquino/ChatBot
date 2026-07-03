<script setup>
import { ref } from 'vue';

const emit = defineEmits(['send']);
defineProps({
  disabled: { type: Boolean, default: false },
});

const draft = ref('');

function submit() {
  const text = draft.value.trim();
  if (!text) return;
  emit('send', text);
  draft.value = '';
}
</script>

<template>
  <form class="input-bar" @submit.prevent="submit">
    <textarea
      v-model="draft"
      class="field"
      placeholder="Ask a question about your documents…"
      rows="1"
      :disabled="disabled"
      @keydown.enter.exact.prevent="submit"
    ></textarea>
    <button class="send" type="submit" :disabled="disabled || !draft.trim()">
      Send
    </button>
  </form>
</template>

<style scoped>
.input-bar {
  display: flex;
  gap: 10px;
  padding: 12px;
  border-top: 1px solid var(--panel-2);
  background: var(--panel);
}
.field {
  flex: 1;
  resize: none;
  border: 1px solid var(--panel-2);
  background: var(--bg);
  color: var(--text);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  max-height: 120px;
}
.field:focus {
  outline: none;
  border-color: var(--accent);
}
.send {
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 0 20px;
  font-weight: 600;
  cursor: pointer;
}
.send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.send:not(:disabled):hover {
  background: var(--accent-2);
}
</style>
