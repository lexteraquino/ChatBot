<script setup>
defineProps({
  role: { type: String, required: true }, // 'user' | 'bot'
  text: { type: String, default: '' },
  time: { type: String, default: '' },
  sources: { type: Array, default: () => [] },
  pending: { type: Boolean, default: false },
});
</script>

<template>
  <div class="row" :class="role">
    <div class="bubble" :class="role">
      <div v-if="pending" class="typing" aria-label="Assistant is typing">
        <span></span><span></span><span></span>
      </div>
      <template v-else>
        <p class="text">{{ text }}</p>
        <div v-if="sources.length" class="sources">
          <span class="src-label">Sources:</span>
          <span v-for="s in sources" :key="s" class="src-chip">{{ s }}</span>
        </div>
        <span v-if="time" class="time">{{ time }}</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  margin: 8px 0;
}
.row.user {
  justify-content: flex-end;
}
.row.bot {
  justify-content: flex-start;
}
.bubble {
  max-width: 75%;
  padding: 10px 14px;
  border-radius: 14px;
  line-height: 1.45;
  position: relative;
}
.bubble.user {
  background: var(--user-bubble);
  color: #fff;
  border-bottom-right-radius: 4px;
}
.bubble.bot {
  background: var(--bot-bubble);
  color: var(--text);
  border-bottom-left-radius: 4px;
}
.text {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}
.sources {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.src-label {
  font-size: 11px;
  color: var(--muted);
}
.src-chip {
  font-size: 11px;
  background: rgba(255, 255, 255, 0.12);
  padding: 2px 8px;
  border-radius: 10px;
}
.time {
  display: block;
  margin-top: 6px;
  font-size: 10px;
  opacity: 0.6;
  text-align: right;
}
.typing {
  display: flex;
  gap: 4px;
  padding: 4px 0;
}
.typing span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--muted);
  animation: blink 1.4s infinite both;
}
.typing span:nth-child(2) {
  animation-delay: 0.2s;
}
.typing span:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes blink {
  0%,
  80%,
  100% {
    opacity: 0.3;
  }
  40% {
    opacity: 1;
  }
}
</style>
