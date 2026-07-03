import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE || '';

const api = axios.create({ baseURL });

export async function sendMessage(question) {
  const { data } = await api.post('/api/chat', { question });
  return data; // { answer, sources }
}

export async function uploadDocuments(files) {
  const form = new FormData();
  for (const file of files) form.append('files', file);
  const { data } = await api.post('/api/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data; // { uploaded: [{ source, chunks }], failed: [{ source, error }] }
}

export async function fetchDocuments() {
  const { data } = await api.get('/api/documents');
  return data.documents; // [{ source, chunks }]
}
