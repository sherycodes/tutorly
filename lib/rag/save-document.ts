import type { Database } from '@/lib/database.types';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SavedDocumentProps } from '../types';
import { chunkText } from './chunk';
import { embedDocuments } from './embed';

export async function saveDocument(
  supabase: SupabaseClient<Database>,
  values: SavedDocumentProps,
): Promise<{ error: string } | { chunkCount: number }> {
  const { companionId, name, text, storagePath, fileSize } = values;
  const chunks = await chunkText(text);

  let embeddings: number[][];
  try {
    embeddings = await embedDocuments(chunks);
  } catch (embedError) {
    console.error('Embedding failed:', embedError);
    return { error: 'Could not process your notes. Please try again.' };
  }

  const { error } = await supabase.rpc('add_companion_document', {
    p_companion_id: companionId,
    p_name: name,
    p_chunks: chunks.map((content, index) => ({
      content,
      embedding: embeddings[index],
    })),
    p_storage_path: storagePath,
    p_file_size: fileSize,
  });

  if (error) {
    console.error('add_companion_document failed:', error.message);
    return { error: 'Could not save your notes. Please try again.' };
  }

  return { chunkCount: chunks.length };
}
