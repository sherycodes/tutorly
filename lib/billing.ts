import { cache } from 'react';
import { PRO_STATUSES } from './constants';
import { createClient } from './supabase/server';
import type { Plan, UsagePeriod } from './types';
import { getMonthStart, getNextMonthStart } from './utils';

export const getUsagePeriod = cache(async (): Promise<UsagePeriod> => {
  const freePeriod: UsagePeriod = {
    plan: 'free',
    start: getMonthStart(),
    resetsAt: getNextMonthStart(),
  };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;

  if (!userId) {
    return freePeriod;
  }

  const { data: subscription, error } = await supabase
    .from('subscriptions')
    .select('status, current_period_start, current_period_end')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('getUsagePeriod failed:', error.message);
    return freePeriod;
  }

  if (!subscription?.status || !PRO_STATUSES.includes(subscription.status)) {
    return freePeriod;
  }

  return {
    plan: 'pro',
    start: subscription.current_period_start ?? freePeriod.start,
    resetsAt: subscription.current_period_end ?? freePeriod.resetsAt,
  };
});

export const getPlan = cache(async (): Promise<Plan> => {
  const { plan } = await getUsagePeriod();
  return plan;
});
