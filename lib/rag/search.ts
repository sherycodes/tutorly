import { createAdminClient } from '@/lib/supabase/admin';
import { embedQuery } from './embed';

const MATCH_COUNT = 4;
const MIN_SIMILARITY = 0.5;

export async function searchCompanionNotes(companionId: string, query: string) {
  const supabase = createAdminClient();
  const queryEmbedding = await embedQuery(query);

  const { data, error } = await supabase.rpc('match_companion_chunks', {
    p_companion_id: companionId,
    query_embedding: JSON.stringify(queryEmbedding),
    match_count: MATCH_COUNT,
  });

  if (error) {
    console.error('match_companion_chunks failed:', error.message);
    return 'The class notes could not be searched right now.';
  }

  const relevant = data.filter((chunk) => chunk.similarity >= MIN_SIMILARITY);

  if (relevant.length === 0) {
    return 'No relevant class notes found for this question.';
  }

  return relevant.map((chunk) => chunk.content).join('\n\n---\n\n');
}
