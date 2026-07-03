import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'documents.json');

/**
 * The store is a simple JSON-backed list of document chunks:
 *   { id, source, chunkIndex, text }
 * This keeps Phase 2 lightweight; it can later be swapped for a vector DB.
 */

export async function loadDocuments() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

export async function saveDocuments(docs) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(docs, null, 2), 'utf-8');
}

export async function addDocumentChunks(chunks) {
  const existing = await loadDocuments();
  const merged = [...existing, ...chunks];
  await saveDocuments(merged);
  return merged;
}

export async function listSources() {
  const docs = await loadDocuments();
  const sources = new Map();
  for (const d of docs) {
    sources.set(d.source, (sources.get(d.source) || 0) + 1);
  }
  return [...sources.entries()].map(([source, chunks]) => ({ source, chunks }));
}
