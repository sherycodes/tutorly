import { UpgradeLink } from '@/components/billing/upgrade-link';
import { Card, CardContent } from '@/components/ui/card';
import { getUsagePeriod } from '@/lib/billing';
import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { dayFormatter } from '@/lib/utils';
import { connection } from 'next/server';
import { getUsedSeconds } from './queries';

export async function MinutesUsage() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { plan, start, resetsAt } = await getUsagePeriod();
  const usedSeconds = await getUsedSeconds(data?.claims.sub ?? '', start);

  const limitMinutes = PLAN_LIMITS[plan].voiceMinutes;
  const minutesLabel = plan === 'free' ? 'free minutes' : 'Pro minutes';
  const usedMinutes = Math.min(limitMinutes, Math.ceil(usedSeconds / 60));
  const leftMinutes = limitMinutes - usedMinutes;
  const percent = Math.round((usedMinutes / limitMinutes) * 100);
  const showUpgrade = plan === 'free' && percent >= 80;
  const resetDate = dayFormatter.format(new Date(resetsAt));

  return (
    <Card>
      <CardContent className='space-y-3'>
        <div className='flex items-baseline justify-between gap-4'>
          <p className='font-medium'>
            {usedMinutes} of {limitMinutes} {minutesLabel} used
          </p>
          <p className='text-sm text-muted-foreground'>
            {leftMinutes === 0 ? 'None left' : `${leftMinutes} min left`}
          </p>
        </div>
        <div
          role='progressbar'
          aria-label='Minutes used'
          aria-valuemin={0}
          aria-valuemax={limitMinutes}
          aria-valuenow={usedMinutes}
          className='h-2 overflow-hidden rounded-full bg-muted'
        >
          <div
            className='h-full rounded-full bg-primary transition-all'
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className='text-sm text-muted-foreground'>
          Resets on {resetDate}.
          {showUpgrade && (
            <>
              {' '}
              Running low?{' '}
              <UpgradeLink>
                {`Get ${PLAN_LIMITS.pro.voiceMinutes} minutes a month with Pro`}
              </UpgradeLink>
            </>
          )}
        </p>
      </CardContent>
    </Card>
  );
}
