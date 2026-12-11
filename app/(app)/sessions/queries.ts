import { RECENT_SESSIONS_LIMIT } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { getMonthStart } from '@/lib/utils';
import { cache } from 'react';
import z from 'zod';

export const getUsedSecondsThisMonth = async (userId: string) => {
  const supabase = await createClient();

  const { data: sessions, error } = await supabase
    .from('sessions')
    .select('duration_seconds')
    .eq('user_id', userId)
    .gte('started_at', getMonthStart());

  if (error) {
    console.error('getUsedSecondsThisMonth failed:', error.message);
    return 0;
  }

  return sessions.reduce(
    (total, session) => total + session.duration_seconds!,
    0,
  );
};

export const getSessions = cache(async () => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('sessions')
    .select(
      'id, companion_name, status, duration_seconds, started_at, companions(id, subject)',
    )
    .order('started_at', { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(`Failed to load sessions: ${error.message}`);
  }

  return data;
});

export const getRecentSessions = cache(async () => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('sessions')
    .select(
      'id, companion_name, status, duration_seconds, started_at, summary, companions(id, subject)',
    )
    .order('started_at', { ascending: false })
    .limit(RECENT_SESSIONS_LIMIT);

  if (error) {
    throw new Error(`Failed to load recent sessions: ${error.message}`);
  }

  return data;
});

export const getSessionDetails = cache(async (sessionId: string) => {
  if (!z.uuid().safeParse(sessionId).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('sessions')
    .select('*, companions(id, subject)')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load session: ${error.message}`);
  }

  return data;
});
