import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const DIMENSIONS = 1536;
const BATCH_SIZE = 100;
const EMBEDDING_MODEL = 'gemini-embedding-001';

type TaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

async function embed(texts: string[], taskType: TaskType) {
  const embeddings: number[][] = [];

  for (let size = 0; size < texts.length; size += BATCH_SIZE) {
    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: texts.slice(size, size + BATCH_SIZE),
      config: { taskType, outputDimensionality: DIMENSIONS },
    });

    for (const item of response.embeddings ?? []) {
      embeddings.push(item.values ?? []);
    }
  }

  return embeddings;
}

export function embedDocuments(texts: string[]) {
  return embed(texts, 'RETRIEVAL_DOCUMENT');
}

export async function embedQuery(text: string) {
  const [embedding] = await embed([text], 'RETRIEVAL_QUERY');
  return embedding;
}
