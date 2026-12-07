import { Card, CardContent } from '@/components/ui/card';
import { PLAN_LIMITS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { connection } from 'next/server';
import { getUsedSecondsThisMonth } from './queries';

export async function MinutesUsage() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const usedSeconds = await getUsedSecondsThisMonth(data?.claims.sub ?? '');

  const limitMinutes = PLAN_LIMITS.free.voiceMinutes;
  const usedMinutes = Math.min(limitMinutes, Math.ceil(usedSeconds / 60));
  const leftMinutes = limitMinutes - usedMinutes;
  const percent = Math.round((usedMinutes / limitMinutes) * 100);

  return (
    <Card>
      <CardContent className='space-y-3'>
        <div className='flex items-baseline justify-between gap-4'>
          <p className='font-medium'>
            {usedMinutes} of {limitMinutes} free minutes used this month
          </p>
          <p className='text-sm text-muted-foreground'>
            {leftMinutes === 0 ? 'None left' : `${leftMinutes} min left`}
          </p>
        </div>
        <div
          role='progressbar'
          aria-label='Free minutes used'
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
      </CardContent>
    </Card>
  );
}
