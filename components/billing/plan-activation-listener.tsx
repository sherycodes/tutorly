'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function PlanActivationListener({ userId }: { userId: string }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`subscription-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'subscriptions',
          filter: `user_id=eq.${userId}`,
        },
        () => router.refresh(),
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') router.refresh();
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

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
