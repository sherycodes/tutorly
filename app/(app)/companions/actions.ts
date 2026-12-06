'use server';

import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/types';
import { companionSchema, type CompanionInput } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import z from 'zod';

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

  if ((count ?? 0) >= PLAN_LIMITS.free.companions) {
    return {
      error: `The free plan allows ${PLAN_LIMITS.free.companions} companions. Upgrade to create more.`,
    };
  }

  const { name, topic, subject, voice, style, durationMinutes, isPublic } =
    parsed.data;

  const { error, data: companion } = await supabase
    .from('companions')
    .insert({
      name,
      topic,
      subject,
      voice,
      style,
      duration_minutes: durationMinutes,
      is_public: isPublic,
    })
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
