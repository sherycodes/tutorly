import { CompanionSkeleton } from '@/components/skeletons/companion';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { getCompanion } from '../../queries';
import { SessionLoader } from './session-loader';

export async function generateMetadata({
  params,
}: PageProps<'/companions/[id]/session'>): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const companion = await getCompanion(id);
  return { title: `Session with ${companion?.name ?? 'companion'} · Tutorly` };
}

export default function SessionPage({
  params,
}: PageProps<'/companions/[id]/session'>) {
  return (
    <div className='mx-auto w-full max-w-3xl'>
      <Suspense fallback={<CompanionSkeleton />}>
        {params.then(({ id }) => (
          <SessionLoader id={id} />
        ))}
      </Suspense>
    </div>
  );
}
