import { SessionDetailsSkeleton } from '@/components/skeletons/session-details';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { getSessionDetails } from '../queries';
import { SessionDetails } from './session-details';

export async function generateMetadata({
  params,
}: PageProps<'/sessions/[id]'>): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const session = await getSessionDetails(id);
  return {
    title: session
      ? `Session with ${session.companion_name} · Tutorly`
      : 'Session not found · Tutorly',
  };
}

export default function SessionDetailsPage({
  params,
}: PageProps<'/sessions/[id]'>) {
  return (
    <div className='mx-auto w-full max-w-3xl'>
      <Suspense fallback={<SessionDetailsSkeleton />}>
        {params.then(({ id }) => (
          <SessionDetails id={id} />
        ))}
      </Suspense>
    </div>
  );
}
