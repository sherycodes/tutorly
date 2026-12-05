'use server';

import { createClient } from '@/lib/supabase/server';
import { cache } from 'react';
import z from 'zod';

export const getCompanion = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('companions')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getCompanion Failed', error.message);
    return null;
  }

  return data;
});
