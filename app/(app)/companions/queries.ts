import { createClient } from '@/lib/supabase/server';
import { CompanionScope } from '@/lib/types';
import type { CompanionFilters } from '@/lib/validations';
import { cache } from 'react';
import z from 'zod';

export const getCompanions = cache(
  async ({ q, subject }: CompanionFilters, scope: CompanionScope = 'all') => {
    const supabase = await createClient();
    let query = supabase
      .from('companions')
      .select('*, bookmarks(user_id)')
      .order('created_at', { ascending: false })
      .limit(60);

    if (scope === 'mine') {
      const { data } = await supabase.auth.getClaims();
      const userId = data?.claims.sub;
      if (!userId) return [];
      query = query.eq('user_id', userId);
    }

    if (scope === 'bookmarked') {
      const { data: bookmarks, error } = await supabase
        .from('bookmarks')
        .select('companion_id');

      if (error) {
        console.error('getCompanions bookmarks failed:', error.message);
        return [];
      }

      if (bookmarks.length === 0) return [];
      query = query.in(
        'id',
        bookmarks.map((bookmark) => bookmark.companion_id),
      );
    }

    const search = q.replace(/[,()"\\%_*]/g, ' ').trim();
    if (search) {
      query = query.or(`name.ilike.%${search}%,topic.ilike.%${search}%`);
    }

    if (subject) {
      query = query.eq('subject', subject);
    }

    const { data, error } = await query;

    if (error) {
      console.error('getCompanions failed:', error.message);
      return [];
    }

    return data;
  },
);

export const getCompanion = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('companions')
    .select('*, bookmarks(user_id)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getCompanion Failed', error.message);
    return null;
  }

  return data;
});

export const getDocuments = cache(async (companionId: string) => {
  if (!z.uuid().safeParse(companionId).success) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('companion_documents')
    .select(
      'id, name, created_at, storage_path, file_size, document_chunks(count)',
    )
    .eq('companion_id', companionId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load documents: ${error.message}`);
  }

  return data.map(({ document_chunks, ...document }) => ({
    ...document,
    sectionCount: document_chunks[0]?.count ?? 0,
  }));
});
