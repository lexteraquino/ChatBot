import { InferenceClient } from '@huggingface/inference';

const HF_API_TOKEN = process.env.HF_API_TOKEN;
const CHAT_MODEL = process.env.HF_CHAT_MODEL || 'meta-llama/Llama-3.1-8B-Instruct';
const QA_MODEL = process.env.HF_QA_MODEL || 'distilbert-base-cased-distilled-squad';
const ANSWER_MODE = (process.env.ANSWER_MODE || 'chat').toLowerCase();

const client = HF_API_TOKEN ? new InferenceClient(HF_API_TOKEN) : null;

function buildContext(chunks) {
  return chunks
    .map((c, i) => `[Source ${i + 1}: ${c.source}]\n${c.text}`)
    .join('\n\n');
}

/**
 * Generative answer using a chat/instruction model (Phase 3).
 */
async function chatAnswer(question, chunks) {
  const context = buildContext(chunks);
  const systemPrompt =
    'You are a helpful assistant. Answer the user question using ONLY the ' +
    'provided context. If the answer is not in the context, say you do not ' +
    'have that information.';

  const response = await client.chatCompletion({
    model: CHAT_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Context:\n${context}\n\nQuestion: ${question}`,
      },
    ],
    max_tokens: 512,
    temperature: 0.3,
  });

  return response.choices?.[0]?.message?.content?.trim() || '';
}

/**
 * Extractive answer using a question-answering model (Phase 3 alternative).
 */
async function qaAnswer(question, chunks) {
  const context = buildContext(chunks);
  const result = await client.questionAnswering({
    model: QA_MODEL,
    inputs: { question, context },
  });
  return result?.answer?.trim() || '';
}

/**
 * Main entry: given a question and the relevant chunks, produce an answer.
 * Falls back to returning the top passage when no HF token is configured.
 */
export async function generateAnswer(question, chunks) {
  if (chunks.length === 0) {
    return {
      answer:
        "I couldn't find anything relevant in the loaded documents. Try rephrasing your question or adding more documents.",
      sources: [],
    };
  }

  const sources = [...new Set(chunks.map((c) => c.source))];

  if (!client) {
    // Graceful degradation for local testing without a token.
    return {
      answer:
        'No Hugging Face token configured, so here is the most relevant passage:\n\n' +
        chunks[0].text,
      sources,
    };
  }

  try {
    const answer =
      ANSWER_MODE === 'qa'
        ? await qaAnswer(question, chunks)
        : await chatAnswer(question, chunks);
    return { answer: answer || 'I could not generate an answer.', sources };
  } catch (err) {
    const detail =
      err?.message ||
      err?.error ||
      (typeof err === 'object' ? JSON.stringify(err) : String(err));
    console.error('Hugging Face inference error:', detail);
    const error = new Error(
      `The language model request failed: ${detail}`
    );
    error.cause = err;
    throw error;
  }
}
