import { Welcome } from '@/components/dashboard/welcome';
import { RecentSessionsSkeleton } from '@/components/skeletons/recent-sessions';
import { WelcomeSkeleton } from '@/components/skeletons/welcome';
import { Button } from '@/components/ui/button';
import { Mic, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { MinutesUsage } from '../sessions/minutes-usage';
import { RecentSessions } from './recent-sessions';

export const metadata: Metadata = {
  title: 'Dashboard · Tutorly',
};

export default function DashboardPage() {
  return (
    <div className='space-y-8'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <Suspense fallback={<WelcomeSkeleton />}>
          <Welcome />
        </Suspense>

        <div className='flex flex-wrap gap-2'>
          <Button nativeButton={false} render={<Link href='/companions' />}>
            <Mic />
            Start a session
          </Button>
          <Button
            variant='outline'
            nativeButton={false}
            render={<Link href='/companions/new' />}
          >
            <Plus />
            New companion
          </Button>
        </div>
      </div>

      <Suspense
        fallback={<div className='h-24 animate-pulse rounded-xl bg-muted' />}
      >
        <MinutesUsage />
      </Suspense>

      <section className='space-y-4'>
        <div className='flex items-center justify-between gap-4'>
          <h2 className='font-heading text-xl font-semibold'>
            Recent sessions
          </h2>
          <Link
            href='/sessions'
            className='text-sm text-muted-foreground hover:text-foreground'
          >
            View all
          </Link>
        </div>

        <Suspense fallback={<RecentSessionsSkeleton />}>
          <RecentSessions />
        </Suspense>
      </section>
    </div>
  );
}
