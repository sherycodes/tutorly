'use server';

import { createClient } from '@/lib/supabase/server';
import { CompanionFilters } from '@/lib/validations';
import { cache } from 'react';
import z from 'zod';

export const getCompanions = cache(async ({ q, subject }: CompanionFilters) => {
  const supabase = await createClient();
  let query = supabase
    .from('companions')
    .select('*, bookmarks(user_id)')
    .order('created_at', { ascending: false })
    .limit(60);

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
});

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
