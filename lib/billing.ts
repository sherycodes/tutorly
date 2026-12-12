import { cache } from 'react';
import { PRO_STATUSES } from './constants';
import { createClient } from './supabase/server';
import type { Plan } from './types';

export const getPlan = cache(async (): Promise<Plan> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;

  if (!userId) {
    return 'free';
  }

  const { data: plan, error } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('getPlan failed:', error.message);
    return 'free';
  }

  return plan?.status && PRO_STATUSES.includes(plan?.status) ? 'pro' : 'free';
});
