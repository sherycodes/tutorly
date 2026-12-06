import { CompanionForm } from '@/components/forms/companion';
import { Card, CardContent } from '@/components/ui/card';
import type { Metadata } from 'next';
import { createCompanion } from '../actions';

export const metadata: Metadata = {
  title: 'New companion · Tutorly',
};

export default function NewCompanionPage() {
  return (
    <div className='mx-auto w-full max-w-2xl space-y-6'>
      <div className='space-y-1'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight'>
          Create a companion
        </h1>
        <p className='text-muted-foreground'>
          Choose a subject and topic, pick how your tutor sounds, and start
          learning by talking.
        </p>
      </div>
      <Card>
        <CardContent>
          <CompanionForm
            action={createCompanion}
            submitLabel='Create companion'
            submittingLabel='Creating companion...'
          />
        </CardContent>
      </Card>
    </div>
  );
}
