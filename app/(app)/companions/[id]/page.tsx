import { CompanionSkeleton } from '@/components/skeletons/companion';
import { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { getCompanion } from '../queries';
import { CompanionDetails } from './companion-details';

export async function generateMetadata({
  params,
}: PageProps<'/companions/[id]'>): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const companion = await getCompanion(id);
  return { title: `${companion?.name ?? 'Companion not found'} · Tutorly` };
}

export default function CompanionDetailsPage({
  params,
}: PageProps<'/companions/[id]'>) {
  return (
    <div className='mx-auto w-full max-w-3xl'>
      <Suspense fallback={<CompanionSkeleton />}>
        {params.then(({ id }) => (
          <CompanionDetails id={id} />
        ))}
      </Suspense>
    </div>
  );
}
