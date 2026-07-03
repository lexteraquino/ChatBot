/**
 * Phase 2 ingestion script.
 * Reads every .docx file in backend/documents, extracts text with mammoth,
 * chunks it, and writes the result to backend/data/documents.json.
 *
 * Usage: npm run ingest
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractDocxText, buildChunkRecords } from '../src/docxProcessor.js';
import { saveDocuments } from '../src/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.join(__dirname, '..', 'documents');

async function run() {
  let entries;
  try {
    entries = await fs.readdir(DOCS_DIR);
  } catch {
    console.error(`Documents folder not found: ${DOCS_DIR}`);
    process.exit(1);
  }

  const docxFiles = entries.filter((f) => f.toLowerCase().endsWith('.docx'));
  if (docxFiles.length === 0) {
    console.warn('No .docx files found in documents/. Add files and re-run.');
    await saveDocuments([]);
    return;
  }

  const allChunks = [];
  for (const file of docxFiles) {
    const buffer = await fs.readFile(path.join(DOCS_DIR, file));
    const text = await extractDocxText(buffer);
    const chunks = buildChunkRecords(file, text);
    allChunks.push(...chunks);
    console.log(`Extracted ${chunks.length} chunk(s) from ${file}`);
  }

  await saveDocuments(allChunks);
  console.log(
    `\nDone. Stored ${allChunks.length} chunk(s) from ${docxFiles.length} file(s).`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
