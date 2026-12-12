import { BillingSkeleton } from '@/components/skeletons/billing';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BillingOverview } from './billing-overview';

export const metadata: Metadata = {
  title: 'Billing · Tutorly',
};

export default function BillingPage() {
  return (
    <div className='space-y-6'>
      <div className='space-y-1'>
        <h1 className='font-heading text-3xl font-semibold tracking-tight'>
          Billing
        </h1>
        <p className='text-muted-foreground'>
          Your plan, and what you get with Pro.
        </p>
      </div>

      <Suspense fallback={<BillingSkeleton />}>
        <BillingOverview />
      </Suspense>
    </div>
  );
}
