'use server';

import { getUsagePeriod } from '@/lib/billing';
import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { dayFormatter } from '@/lib/utils';
import { buildAssistant } from '@/lib/vapi/assistant';
import type { CreateAssistantDTO } from '@vapi-ai/web/dist/api';
import { getCompanion } from '../companions/queries';
import { getUsedSeconds } from './queries';

type StartSessionResult =
  | { error: string; upgrade?: boolean }
  | { sessionId: string; assistant: CreateAssistantDTO };

export const startSession = async (
  companionId: string,
): Promise<StartSessionResult> => {
  const companion = await getCompanion(companionId);
  if (!companion) {
    return { error: 'Companion not found' };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in again.' };
  }

  const { plan, start, resetsAt } = await getUsagePeriod();
  const limitMinutes = PLAN_LIMITS[plan].voiceMinutes;
  const limitSeconds = limitMinutes * 60;

  const remainingSeconds =
    limitSeconds - (await getUsedSeconds(user.id, start));

  if (remainingSeconds < 60) {
    return {
      error:
        plan === 'free'
          ? `You've used your ${limitMinutes} free minutes this month.`
          : `You've used all ${limitMinutes} minutes for this billing period. They reset on ${dayFormatter.format(new Date(resetsAt))}.`,
      upgrade: plan === 'free',
    };
  }
  const { data: session, error } = await supabase
    .from('sessions')
    .insert({ companion_id: companion.id, companion_name: companion.name })
    .select('id')
    .single();

  if (error) {
    console.error('startSession failed:', error.message);
    return { error: 'Could not start the session. Please try again.' };
  }

  const currentAssistant = buildAssistant(companion);

  return {
    sessionId: session.id,
    assistant: {
      ...currentAssistant,
      maxDurationSeconds: Math.min(
        currentAssistant.maxDurationSeconds ?? limitSeconds,
        remainingSeconds,
      ),
      metadata: { sessionId: session.id },
      server: { url: process.env.VAPI_WEBHOOK_URL },
      serverMessages: [
        'end-of-call-report',
      ] as unknown as CreateAssistantDTO['serverMessages'],
    },
  };
};
