'use server';

import { getPlan } from '@/lib/billing';
import { PLAN_LIMITS } from '@/lib/constants';
import { chunkText } from '@/lib/rag/chunk';
import { embedDocuments } from '@/lib/rag/embed';
import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/types';
import {
  companionSchema,
  documentSchema,
  type CompanionInput,
  type DocumentInput,
} from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import z from 'zod';

const toCompanionRow = (data: CompanionInput) => ({
  name: data.name,
  topic: data.topic,
  subject: data.subject,
  voice: data.voice,
  style: data.style,
  duration_minutes: data.durationMinutes,
  is_public: data.isPublic,
});

export const createCompanion = async (
  values: CompanionInput,
): Promise<ActionState> => {
  const parsed = companionSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in again.' };
  }

  const { count } = await supabase
    .from('companions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const plan = await getPlan();
  const companionLimit = PLAN_LIMITS[plan].companions;

  if ((count ?? 0) >= companionLimit) {
    return {
      error: `The free plan allows ${companionLimit} companions.`,
      upgrade: true,
    };
  }

  const { error, data: companion } = await supabase
    .from('companions')
    .insert(toCompanionRow(parsed.data))
    .select('id')
    .single();

  if (error) {
    console.error('createCompanion failed', error);
    return { error: 'Could not create the companion. Please try again.' };
  }

  revalidatePath('/companions');
  revalidatePath('/dashboard');
  redirect(`/companions/${companion.id}`);
};

export const updateCompanion = async (
  companionId: string,
  values: CompanionInput,
): Promise<ActionState> => {
  const parsed = companionSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const parsedId = z.uuid().safeParse(companionId);
  if (!parsedId.success) {
    return { error: 'Companion not found.' };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in again.' };
  }

  const { error, data: companion } = await supabase
    .from('companions')
    .update(toCompanionRow(parsed.data))
    .eq('id', companionId)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('updateCompanion failed', error);
    return { error: 'Could not update the companion. Please try again.' };
  }

  if (!companion) {
    return { error: 'Companion not found.' };
  }

  revalidatePath('/companions');
  revalidatePath(`/companions/${companionId}`);
  revalidatePath('/dashboard');
  redirect(`/companions/${companion.id}`);
};

export const toggleBookmark = async (
  companionId: string,
  bookmarked: boolean,
): Promise<ActionState> => {
  if (!z.uuid().safeParse(companionId).success)
    return { error: 'Companion not found.' };

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in again.' };
  }

  const { error } = bookmarked
    ? await supabase
        .from('bookmarks')
        .insert({ companion_id: companionId, user_id: user.id })
    : await supabase
        .from('bookmarks')
        .delete()
        .eq('companion_id', companionId)
        .eq('user_id', user.id);

  if (error && error.code !== '23505') {
    console.error('setBookmark failed:', error.message);
    return { error: 'Could not update your bookmark. Please try again.' };
  }

  revalidatePath('/companions');
  revalidatePath(`/companions/${companionId}`);
  revalidatePath('/dashboard');
  return {};
};

export const deleteCompanion = async (
  companionId: string,
): Promise<ActionState> => {
  if (!z.uuid().safeParse(companionId).success) {
    return { error: 'Companion not found.' };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in again.' };
  }

  const { error, data: companion } = await supabase
    .from('companions')
    .delete()
    .eq('id', companionId)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('deleteCompanion failed', error);
    return { error: 'Could not delete the companion. Please try again.' };
  }

  if (!companion) {
    return { error: 'Companion not found.' };
  }

  revalidatePath('/companions');
  revalidatePath('/dashboard');
  redirect('/companions');
};

export const addDocument = async (
  companionId: string,
  values: DocumentInput,
) => {
  const parsed = documentSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;

  if (!userId) {
    return { error: 'Please sign in again.' };
  }

  const { data: companion } = await supabase
    .from('companions')
    .select('id')
    .eq('id', companionId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!companion) {
    return { error: 'You can only add notes to your own companions.' };
  }

  const chunks = await chunkText(parsed.data.text);

  let embeddings: number[][];
  try {
    embeddings = await embedDocuments(chunks);
  } catch (embedError) {
    console.error('Embedding failed:', embedError);
    return { error: 'Could not process your notes. Please try again.' };
  }

  const { error } = await supabase.rpc('add_companion_document', {
    p_companion_id: companionId,
    p_name: parsed.data.name,
    p_chunks: chunks.map((content, index) => ({
      content,
      embedding: embeddings[index],
    })),
  });

  if (error) {
    console.error('add_companion_document failed:', error.message);
    return { error: 'Could not save your notes. Please try again.' };
  }

  revalidatePath(`/companions/${companionId}`);
  return { success: true, chunkCount: chunks.length };
};

export const deleteDocument = async (
  documentId: string,
): Promise<ActionState> => {
  if (!z.uuid().safeParse(documentId).success) {
    return { error: 'Document not found.' };
  }

  const supabase = await createClient();

  const { error, data: document } = await supabase
    .from('companion_documents')
    .delete()
    .eq('id', documentId)
    .select('companion_id')
    .maybeSingle();

  if (error) {
    console.error('deleteDocument failed', error);
    return { error: 'Could not delete the document. Please try again.' };
  }

  if (!document) {
    return { error: 'Document not found.' };
  }

  revalidatePath(`/companions/${document.companion_id}`);
  return { message: 'Notes deleted.' };
};
