import { UpgradeLink } from '@/components/billing/upgrade-link';
import { Card, CardContent } from '@/components/ui/card';
import { getPlan } from '@/lib/billing';
import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { connection } from 'next/server';
import { getUsedSecondsThisMonth } from './queries';

export async function MinutesUsage() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const [usedSeconds, plan] = await Promise.all([
    getUsedSecondsThisMonth(data?.claims.sub ?? ''),
    getPlan(),
  ]);

  const limitMinutes = PLAN_LIMITS[plan].voiceMinutes;
  const minutesLabel = plan === 'free' ? 'free minutes' : 'Pro minutes';
  const usedMinutes = Math.min(limitMinutes, Math.ceil(usedSeconds / 60));
  const leftMinutes = limitMinutes - usedMinutes;
  const percent = Math.round((usedMinutes / limitMinutes) * 100);
  const showUpgrade = plan === 'free' && percent >= 80;

  return (
    <Card>
      <CardContent className='space-y-3'>
        <div className='flex items-baseline justify-between gap-4'>
          <p className='font-medium'>
            {usedMinutes} of {limitMinutes} {minutesLabel} used this month
          </p>
          <p className='text-sm text-muted-foreground'>
            {leftMinutes === 0 ? 'None left' : `${leftMinutes} min left`}
          </p>
        </div>
        <div
          role='progressbar'
          aria-label='Minutes used this month'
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
        {showUpgrade && (
          <p className='text-sm text-muted-foreground'>
            Running low?{' '}
            <UpgradeLink>
              {`Get ${PLAN_LIMITS.pro.voiceMinutes} minutes a month with Pro`}
            </UpgradeLink>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
