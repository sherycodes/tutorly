'use client';

import { SUMMARY_WAIT_MS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function SummaryListener({
  sessionId,
  endedAt,
}: {
  sessionId: string;
  endedAt: string | null;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!endedAt) return;
    const waitLeft = new Date(endedAt).getTime() + SUMMARY_WAIT_MS - Date.now();
    const timer = setTimeout(
      () => router.refresh(),
      Math.max(0, waitLeft) + 1000,
    );
    return () => clearTimeout(timer);
  }, [endedAt, router]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`channel-${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sessions',
          filter: `id=eq.${sessionId}`,
        },
        () => router.refresh(),
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') router.refresh();
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId, router]);

  return (
    <section className='space-y-2 rounded-xl border border-dashed p-4'>
      <h2 className='font-heading font-semibold'>Summary</h2>
      <p className='text-sm text-muted-foreground'>
        {endedAt ? 'Writing your summary…' : 'Saving your session…'}
      </p>
    </section>
  );
}
