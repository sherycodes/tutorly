import { getUsedSecondsThisMonth } from '@/app/(app)/sessions/queries';
import { SessionRoom } from '@/components/session/session-room';
import { getPlan } from '@/lib/billing';
import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { getCompanion } from '../../queries';

export async function SessionLoader({ id }: { id: string }) {
  await connection();
  const companion = await getCompanion(id);
  if (!companion) notFound();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const [usedSeconds, plan] = await Promise.all([
    getUsedSecondsThisMonth(data?.claims.sub ?? ''),
    getPlan(),
  ]);
  const remainingMinutes = Math.max(
    0,
    Math.floor((PLAN_LIMITS[plan].voiceMinutes * 60 - usedSeconds) / 60),
  );

  return (
    <SessionRoom
      companionId={companion.id}
      companionName={companion.name}
      subject={companion.subject}
      topic={companion.topic}
      remainingMinutes={remainingMinutes}
      plan={plan}
    />
  );
}
