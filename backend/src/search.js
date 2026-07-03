/**
 * Phase 2/3: lightweight keyword search over stored document chunks.
 * Uses a TF-style overlap score with simple tokenization. This is intentionally
 * dependency-free so it can later be replaced by embeddings / a vector DB.
 */

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
  'to', 'of', 'in', 'on', 'for', 'with', 'as', 'by', 'at', 'from', 'that', 'this',
  'it', 'its', 'i', 'you', 'he', 'she', 'they', 'we', 'do', 'does', 'did', 'how',
  'what', 'when', 'where', 'why', 'who', 'which', 'can', 'could', 'would', 'should',
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/**
 * Return the top-k most relevant chunks for a question.
 */
export function searchChunks(question, chunks, { topK = 3 } = {}) {
  const queryTokens = tokenize(question);
  if (queryTokens.length === 0 || chunks.length === 0) return [];

  const queryFreq = new Map();
  for (const t of queryTokens) queryFreq.set(t, (queryFreq.get(t) || 0) + 1);

  const scored = chunks.map((chunk) => {
    const tokens = tokenize(chunk.text);
    const tokenSet = new Set(tokens);
    let score = 0;
    for (const [term, qf] of queryFreq) {
      if (tokenSet.has(term)) {
        const tf = tokens.filter((t) => t === term).length;
        score += qf * (1 + Math.log(1 + tf));
      }
    }
    // Normalize by chunk length so long chunks don't dominate.
    const normalized = score / Math.sqrt(tokens.length || 1);
    return { chunk, score: normalized };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.chunk);
}
