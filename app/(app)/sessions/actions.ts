'use server';

import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { buildAssistant } from '@/lib/vapi/assistant';
import type { CreateAssistantDTO } from '@vapi-ai/web/dist/api';
import { getCompanion } from '../companions/queries';
import { getUsedSecondsThisMonth } from './queries';

type StartSessionResult =
  | { error: string }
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

  const limitSeconds = PLAN_LIMITS.free.voiceMinutes * 60;

  const remainingSeconds =
    limitSeconds - (await getUsedSecondsThisMonth(user.id));

  if (remainingSeconds < 60) {
    return {
      error: `You've used your ${PLAN_LIMITS.free.voiceMinutes} free minutes this month. Upgrade to keep learning.`,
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
