import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';

import { extractDocxText, buildChunkRecords } from './src/docxProcessor.js';
import { searchChunks } from './src/search.js';
import { generateAnswer } from './src/huggingface.js';
import { loadDocuments, addDocumentChunks, listSources } from './src/store.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Only accept .docx uploads, capped at 10 MB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.originalname.toLowerCase().endsWith('.docx');
    cb(ok ? null : new Error('Only .docx files are supported'), ok);
  },
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// List ingested document sources.
app.get('/api/documents', async (_req, res, next) => {
  try {
    res.json({ documents: await listSources() });
  } catch (err) {
    next(err);
  }
});

// Phase 6: upload one or more .docx files at runtime.
app.post('/api/upload', upload.array('files', 20), async (req, res, next) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploaded = [];
    const failed = [];
    for (const file of files) {
      try {
        const text = await extractDocxText(file.buffer);
        if (!text) {
          failed.push({ source: file.originalname, error: 'No text extracted' });
          continue;
        }
        const chunks = buildChunkRecords(file.originalname, text);
        await addDocumentChunks(chunks);
        uploaded.push({ source: file.originalname, chunks: chunks.length });
      } catch (err) {
        failed.push({ source: file.originalname, error: err.message });
      }
    }

    if (uploaded.length === 0) {
      return res
        .status(422)
        .json({ error: 'Could not process any of the uploaded files', failed });
    }
    res.json({ uploaded, failed });
  } catch (err) {
    next(err);
  }
});

// Phase 3/4: the main chat endpoint.
app.post('/api/chat', async (req, res, next) => {
  try {
    const question = (req.body?.question || '').toString().trim();
    if (!question) {
      return res.status(400).json({ error: 'A "question" field is required' });
    }

    const documents = await loadDocuments();
    const relevant = searchChunks(question, documents, { topK: 3 });
    const { answer, sources } = await generateAnswer(question, relevant);

    res.json({ answer, sources });
  } catch (err) {
    next(err);
  }
});

// Central error handler.
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Chatbot backend listening on http://localhost:${PORT}`);
});
