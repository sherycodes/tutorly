'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface Props {
  channelName: string;
  table: 'sessions' | 'subscriptions';
  filter: string;
}

export function useRefreshOnUpdate({ channelName, table, filter }: Props) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(channelName);
    let cancelled = false;

    const subscribe = async () => {
      const { data } = await supabase.auth.getSession();
      await supabase.realtime.setAuth(data.session?.access_token ?? null);
      if (cancelled) return;

      channel
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table, filter },
          () => router.refresh(),
        )
        .subscribe((status, error) => {
          if (status === 'SUBSCRIBED') router.refresh();
          if (error) console.error(`Realtime ${channelName}:`, status, error);
        });
    };

    subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [channelName, table, filter, router]);
}
