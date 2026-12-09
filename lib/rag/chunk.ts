import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,
  chunkOverlap: 100,
});

export async function chunkText(text: string) {
  const chunks = await splitter.splitText(text.trim());
  return chunks.filter((chunk) => chunk.trim().length > 0);
}
