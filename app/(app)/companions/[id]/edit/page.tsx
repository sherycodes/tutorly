import { getCompanion } from '@/app/(app)/companions/queries';
import { CompanionFormSkeleton } from '@/components/skeletons/companion-form';
import { Card, CardContent } from '@/components/ui/card';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { EditCompanion } from './edit-companion';

export async function generateMetadata({
  params,
}: PageProps<'/companions/[id]/edit'>): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const companion = await getCompanion(id);
  return {
    title: `Edit ${companion?.name ?? 'companion'} · Tutorly`,
  };
}

export default function EditCompanionPage({
  params,
}: PageProps<'/companions/[id]/edit'>) {
  return (
    <div className='mx-auto w-full max-w-2xl space-y-6'>
      <div className='space-y-1'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight'>
          Edit companion
        </h1>
        <p className='text-muted-foreground'>
          Change the topic, voice or session length. Your changes apply to the
          next session.
        </p>
      </div>
      <Card>
        <CardContent>
          <Suspense fallback={<CompanionFormSkeleton />}>
            {params.then(({ id }) => (
              <EditCompanion id={id} />
            ))}
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
