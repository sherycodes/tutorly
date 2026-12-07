import { SessionListSkeleton } from '@/components/skeletons/session-list';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MinutesUsage } from './minutes-usage';
import { SessionsList } from './sessions-list';

export const metadata: Metadata = {
  title: 'Sessions · Tutorly',
};

export default function SessionsPage() {
  return (
    <div className='space-y-6'>
      <div className='space-y-1'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight'>
          Sessions
        </h1>
        <p className='text-muted-foreground'>
          Your past lessons and how many free minutes you have left.
        </p>
      </div>

      <Suspense
        fallback={<div className='h-24 animate-pulse rounded-xl bg-muted' />}
      >
        <MinutesUsage />
      </Suspense>

      <Suspense fallback={<SessionListSkeleton />}>
        <SessionsList />
      </Suspense>
    </div>
  );
}
