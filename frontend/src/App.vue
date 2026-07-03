<script setup>
import { ref, nextTick, onMounted } from 'vue';
import ChatMessage from './components/ChatMessage.vue';
import ChatInput from './components/ChatInput.vue';
import { sendMessage, uploadDocuments, fetchDocuments } from './api.js';

const messages = ref([
  {
    role: 'bot',
    text: 'Hi! Ask me anything about your uploaded documents.',
    time: now(),
    sources: [],
  },
]);
const loading = ref(false);
const error = ref('');
const documents = ref([]);
const uploading = ref(false);
const scroller = ref(null);
const fileInput = ref(null);

function now() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function scrollToBottom() {
  await nextTick();
  if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight;
}

async function loadDocs() {
  try {
    documents.value = await fetchDocuments();
  } catch {
    /* backend may not be running yet; ignore */
  }
}

async function handleSend(text) {
  error.value = '';
  messages.value.push({ role: 'user', text, time: now(), sources: [] });
  loading.value = true;
  scrollToBottom();

  try {
    const { answer, sources } = await sendMessage(text);
    messages.value.push({ role: 'bot', text: answer, time: now(), sources });
  } catch (err) {
    const msg =
      err.response?.data?.error || err.message || 'Something went wrong.';
    error.value = msg;
    messages.value.push({
      role: 'bot',
      text: `⚠️ ${msg}`,
      time: now(),
      sources: [],
    });
  } finally {
    loading.value = false;
    scrollToBottom();
  }
}

async function handleFile(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;
  error.value = '';
  uploading.value = true;
  try {
    const { uploaded, failed } = await uploadDocuments(files);

    if (uploaded.length) {
      const summary = uploaded
        .map((u) => `"${u.source}" (${u.chunks} chunk${u.chunks === 1 ? '' : 's'})`)
        .join(', ');
      messages.value.push({
        role: 'bot',
        text: `Added ${uploaded.length} document${uploaded.length === 1 ? '' : 's'}: ${summary}. You can now ask about ${uploaded.length === 1 ? 'it' : 'them'}.`,
        time: now(),
        sources: [],
      });
    }

    if (failed?.length) {
      const failSummary = failed
        .map((f) => `"${f.source}" (${f.error})`)
        .join(', ');
      messages.value.push({
        role: 'bot',
        text: `⚠️ Could not process: ${failSummary}`,
        time: now(),
        sources: [],
      });
    }

    await loadDocs();
    scrollToBottom();
  } catch (err) {
    error.value =
      err.response?.data?.error || err.message || 'Upload failed.';
  } finally {
    uploading.value = false;
    if (fileInput.value) fileInput.value.value = '';
  }
}

onMounted(loadDocs);
</script>

<template>
  <div class="app">
    <div class="chat-card">
      <header class="header">
        <div>
          <h1>DOCX Chatbot</h1>
          <p class="subtitle">
            {{ documents.length }} document{{ documents.length === 1 ? '' : 's' }} loaded
          </p>
        </div>
        <label class="upload-btn" :class="{ busy: uploading }">
          {{ uploading ? 'Uploading…' : 'Upload .docx' }}
          <input
            ref="fileInput"
            type="file"
            accept=".docx"
            multiple
            hidden
            :disabled="uploading"
            @change="handleFile"
          />
        </label>
      </header>

      <main ref="scroller" class="messages">
        <ChatMessage
          v-for="(m, i) in messages"
          :key="i"
          :role="m.role"
          :text="m.text"
          :time="m.time"
          :sources="m.sources"
        />
        <ChatMessage v-if="loading" role="bot" pending />
      </main>

      <p v-if="error" class="error">{{ error }}</p>

      <ChatInput :disabled="loading" @send="handleSend" />
    </div>
  </div>
</template>

<style scoped>
.app {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.chat-card {
  width: 100%;
  max-width: 720px;
  height: min(90vh, 800px);
  display: flex;
  flex-direction: column;
  background: var(--panel);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
}
.header h1 {
  margin: 0;
  font-size: 18px;
  color: #fff;
}
.subtitle {
  margin: 2px 0 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
}
.upload-btn {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}
.upload-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}
.upload-btn.busy {
  opacity: 0.7;
  cursor: wait;
}
.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}
.error {
  margin: 0;
  padding: 8px 20px;
  background: #7f1d1d;
  color: #fecaca;
  font-size: 13px;
}
</style>
