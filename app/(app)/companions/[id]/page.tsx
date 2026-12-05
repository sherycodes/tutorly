import { Metadata } from 'next';
import { getCompanion } from '../queries';
import { Suspense } from 'react';
import { CompanionSkeleton } from '@/components/skeletons/companion';
import { CompanionDetails } from './companion-details';
import { connection } from 'next/server';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const companion = await getCompanion(id);
  return { title: `${companion?.name ?? 'Companion not found'} · Tutorly` };
}

export default function CompanionDetailsPage({ params }: Props) {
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
