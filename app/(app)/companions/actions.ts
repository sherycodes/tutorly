'use server';

import { getPlan } from '@/lib/billing';
import { DOCUMENTS_BUCKET, MAX_PDF_BYTES, PLAN_LIMITS } from '@/lib/constants';
import { saveDocument } from '@/lib/rag/save-document';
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
import { extractText, getDocumentProxy } from 'unpdf';
import z from 'zod';

const removeStoredFiles = async (
  supabase: Awaited<ReturnType<typeof createClient>>,
  paths: string[],
) => {
  if (paths.length === 0) return;

  const { error } = await supabase.storage.from(DOCUMENTS_BUCKET).remove(paths);
  if (error) {
    console.error('Removing stored files failed:', error.message, paths);
  }
};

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

  const folder = `${user.id}/${companionId}`;
  const { data: storedFiles } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .list(folder, { limit: 1000 });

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

  await removeStoredFiles(
    supabase,
    (storedFiles ?? []).map((storedFile) => `${folder}/${storedFile.name}`),
  );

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
  const result = await saveDocument(supabase, {
    companionId,
    name: parsed.data.name,
    text: parsed.data.text,
  });
  if ('error' in result) return result;

  revalidatePath(`/companions/${companionId}`);
  return { success: true, chunkCount: result.chunkCount };
};

export const processPDF = async (
  companionId: string,
  values: { name: string; path: string },
) => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;

  if (!userId) {
    return { error: 'Please sign in again.' };
  }

  if (
    !values.path.startsWith(`${userId}/${companionId}/`) ||
    !values.path.endsWith('.pdf')
  ) {
    return { error: 'Invalid file' };
  }

  const bucket = supabase.storage.from(DOCUMENTS_BUCKET);
  const fail = async (message: string) => {
    await bucket.remove([values.path]);
    return { error: message };
  };

  const { data: file, error: downloadError } = await bucket.download(
    values.path,
  );
  if (downloadError) {
    console.error('PDF download failed:', downloadError.message);
    return fail('Could not read your PDF. Please try again.');
  }

  let text: string;

  try {
    const pdf = await getDocumentProxy(
      new Uint8Array(await file.arrayBuffer()),
    );
    const result = await extractText(pdf, { mergePages: true });
    text = result.text;
  } catch (pdfError) {
    console.error('PDF parse failed:', pdfError);
    return fail('This file could not be opened as a PDF.');
  }

  const parsed = documentSchema.safeParse({ name: values.name, text });
  if (!parsed.success) {
    const tooShort = text.trim().length < 50;
    return fail(
      tooShort
        ? 'This PDF has no readable text. Scanned pages are not supported.'
        : parsed.error.issues[0].message,
    );
  }

  const result = await saveDocument(supabase, {
    companionId,
    name: parsed.data.name,
    text: parsed.data.text,
    storagePath: values.path,
    fileSize: file.size,
  });
  if ('error' in result) return fail(result.error);

  revalidatePath(`/companions/${companionId}`);
  return { success: true, chunkCount: result.chunkCount };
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
    .select('companion_id, storage_path')
    .maybeSingle();

  if (error) {
    console.error('deleteDocument failed', error);
    return { error: 'Could not delete the document. Please try again.' };
  }

  if (!document) {
    return { error: 'Document not found.' };
  }

  if (document.storage_path) {
    await removeStoredFiles(supabase, [document.storage_path]);
  }

  revalidatePath(`/companions/${document.companion_id}`);
  return { message: 'Notes deleted.' };
};

export const requestUpload = async (
  companionId: string,
  file: { name: string; size: number },
) => {
  if (!/\.pdf$/i.test(file.name)) {
    return { error: 'Only PDF files are supported.' };
  }

  if (file.size > MAX_PDF_BYTES) {
    return { error: 'This PDF is too big. Keep it under 5 MB.' };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) return { error: 'Please sign in again.' };

  const { data: companion } = await supabase
    .from('companions')
    .select('id')
    .eq('id', companionId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!companion) {
    return { error: 'You can only add notes to your own companions.' };
  }

  const filePath = `${userId}/${companionId}/${crypto.randomUUID()}.pdf`;

  const { data: uploadData, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUploadUrl(filePath);

  if (error) {
    console.error('createSignedUploadUrl failed:', error.message);
    return { error: 'Could not start the upload. Please try again.' };
  }

  return { path: uploadData.path, token: uploadData.token };
};

export const getDocumentUrl = async (documentId: string) => {
  if (!z.uuid().safeParse(documentId).success) {
    return { error: 'Document not found.' };
  }

  const supabase = await createClient();

  const { data: document } = await supabase
    .from('companion_documents')
    .select('storage_path')
    .eq('id', documentId)
    .maybeSingle();

  if (!document?.storage_path) {
    return { error: 'This file is not available.' };
  }

  const { data, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(document.storage_path, 60);

  if (error) {
    console.error('createSignedUrl failed:', error.message);
    return { error: 'Could not open the PDF. Please try again.' };
  }

  return { url: data.signedUrl };
};
