# DOCX Chatbot (Vue.js + Node/Express + Hugging Face)

A chatbot that answers questions from your Word (`.docx`) documents. It extracts
text with **mammoth**, finds relevant passages with keyword search, and generates
answers using the **Hugging Face** inference API.

```
Chatbot/
├── backend/     Node.js + Express API (DOCX ingestion, search, HF inference)
└── frontend/    Vue 3 + Vite chat UI
```

## Prerequisites

- Node.js 18+ (uses native `fetch` and `--watch`)
- A free Hugging Face token: https://huggingface.co/settings/tokens

## 1. Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env   # then edit .env and paste your HF_API_TOKEN
```

### Load documents (Phase 2)

Put `.docx` files in `backend/documents/`, then:

```powershell
npm run ingest
```

This writes extracted, chunked text to `backend/data/documents.json`.
(You can also upload files at runtime from the UI — Phase 6.)

### Run the API

```powershell
npm run dev      # http://localhost:3001
```

**Endpoints**

| Method | Route            | Purpose                              |
| ------ | ---------------- | ------------------------------------ |
| GET    | `/api/health`    | Health check                         |
| GET    | `/api/documents` | List ingested document sources       |
| POST   | `/api/upload`    | Upload one or more `.docx` (multipart `files`) |
| POST   | `/api/chat`      | `{ "question": "..." }` → `{ answer, sources }` |

> Without an `HF_API_TOKEN` the backend still runs and returns the most relevant
> passage, so you can test end-to-end before adding a token.

## 2. Frontend

```powershell
cd frontend
npm install
npm run dev      # http://localhost:5173
```

Vite proxies `/api/*` to the backend on port 3001, so run both together.

## Configuration (`backend/.env`)

| Variable        | Default                                | Notes                          |
| --------------- | -------------------------------------- | ------------------------------ |
| `HF_API_TOKEN`  | –                                      | Your Hugging Face token        |
| `HF_CHAT_MODEL` | `meta-llama/Llama-3.1-8B-Instruct`     | Used when `ANSWER_MODE=chat`   |
| `HF_QA_MODEL`   | `distilbert-base-cased-distilled-squad`| Used when `ANSWER_MODE=qa`     |
| `ANSWER_MODE`   | `chat`                                 | `chat` (generative) or `qa`    |
| `PORT`          | `3001`                                 | Backend port                   |

## Deployment (Phase 5)

- **Backend** → Render / Hugging Face Spaces / Azure App Service. Set env vars there.
- **Frontend** → Netlify / Vercel / Azure Static Web Apps. Set `VITE_API_BASE`
  to your deployed backend URL and rebuild.

## Roadmap (Phase 5–6)

- Swap keyword search for embeddings + a vector DB for better accuracy at scale.
- Multi-language support via multilingual Hugging Face models.
