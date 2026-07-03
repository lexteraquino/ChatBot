import mammoth from 'mammoth';

/**
 * Extract plain text from a .docx buffer using mammoth (Phase 2).
 */
export async function extractDocxText(buffer) {
  const { value } = await mammoth.extractRawText({ buffer });
  return value.replace(/\r\n/g, '\n').trim();
}

/**
 * Split long text into overlapping chunks so search + the model context
 * stay focused. Splits on paragraph boundaries where possible.
 */
export function chunkText(text, { maxChars = 1000, overlap = 150 } = {}) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks = [];
  let current = '';

  for (const para of paragraphs) {
    if (current.length + para.length + 2 <= maxChars) {
      current = current ? `${current}\n\n${para}` : para;
    } else {
      if (current) chunks.push(current);
      if (para.length <= maxChars) {
        current = para;
      } else {
        // Paragraph itself is too large: hard-split it.
        for (let i = 0; i < para.length; i += maxChars - overlap) {
          chunks.push(para.slice(i, i + maxChars));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Turn an extracted document into stored chunk records.
 */
export function buildChunkRecords(source, text) {
  return chunkText(text).map((chunk, index) => ({
    id: `${source}#${index}`,
    source,
    chunkIndex: index,
    text: chunk,
  }));
}
