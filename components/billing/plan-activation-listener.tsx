'use client';

import { useRefreshOnUpdate } from '@/hooks/use-refresh-on-update';

export function PlanActivationListener({ userId }: { userId: string }) {
  useRefreshOnUpdate({
    channelName: `subscription-${userId}`,
    table: 'subscriptions',
    filter: `user_id=eq.${userId}`,
  });

  return (
    <section className='space-y-2 rounded-xl border border-dashed p-6'>
      <h1 className='font-heading text-2xl font-semibold'>
        Activating your plan…
      </h1>
      <p className='text-sm text-muted-foreground'>
        Payment received. This usually takes a few seconds.
      </p>
    </section>
  );
}
