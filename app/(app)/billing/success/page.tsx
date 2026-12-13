import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SuccessContent } from './success-content';

export const metadata: Metadata = {
  title: 'Welcome to Pro · Tutorly',
};

export default function BillingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <Suspense
      fallback={<p className='text-muted-foreground'>Checking your payment…</p>}
    >
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
