import { createClient } from '@/lib/supabase/server';
import { getMonthStart } from '@/lib/utils';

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
