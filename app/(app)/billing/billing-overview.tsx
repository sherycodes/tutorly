import { PlanCard } from '@/components/billing/plan-card';
import { SubmitButton } from '@/components/shared/submit-button';
import { Button } from '@/components/ui/button';
import { getPlan } from '@/lib/billing';
import { dayFormatter } from '@/lib/utils';
import { connection } from 'next/server';
import { createCheckoutSession, createPortalSession } from './actions';
import { getSubscription } from './queries';

function getSubscriptionMessage(
  subscription: NonNullable<Awaited<ReturnType<typeof getSubscription>>>,
) {
  const periodEnd = subscription.current_period_end
    ? dayFormatter.format(new Date(subscription.current_period_end))
    : null;

  if (subscription.cancel_at_period_end) {
    return periodEnd
      ? `Your Pro plan ends on ${periodEnd}. You keep all Pro features until then.`
      : 'Your Pro plan ends at the end of this billing period.';
  }

  return periodEnd ? `Your plan renews on ${periodEnd}.` : null;
}

export async function BillingOverview() {
  await connection();
  const [plan, subscription] = await Promise.all([
    getPlan(),
    getSubscription(),
  ]);

  const isPro = plan === 'pro';

  return (
    <div className='space-y-6'>
      {isPro && subscription && (
        <section className='flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='space-y-1'>
            <h2 className='font-heading font-semibold'>
              You&apos;re on Tutorly Pro
            </h2>
            <p className='text-sm text-muted-foreground'>
              {getSubscriptionMessage(subscription)}
            </p>
          </div>
          <form action={createPortalSession}>
            <SubmitButton variant='outline'>Manage subscription</SubmitButton>
          </form>
        </section>
      )}

      <div className='grid gap-4 md:grid-cols-2'>
        <PlanCard plan='free' isCurrent={!isPro} />

        <PlanCard plan='pro' isCurrent={isPro}>
          {isPro ? (
            <Button variant='outline' className='w-full' disabled>
              Your current plan
            </Button>
          ) : (
            <form action={createCheckoutSession} className='w-full'>
              <SubmitButton className='w-full'>Upgrade to Pro</SubmitButton>
            </form>
          )}
        </PlanCard>
      </div>

      <p className='text-center text-sm text-muted-foreground'>
        Payments are handled by Stripe. You can cancel anytime and keep Pro
        until the end of the month you paid for.
      </p>
    </div>
  );
}
