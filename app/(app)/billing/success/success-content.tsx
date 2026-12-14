import { PlanActivationListener } from '@/components/billing/plan-activation-listener';
import { PRO_STATUSES } from '@/lib/constants';
import { stripe } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import type Stripe from 'stripe';

export async function SuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  await connection();
  const { session_id } = await searchParams;
  if (!session_id) redirect('/billing');

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  if (!userId) redirect('/sign-in');

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id, status')
    .eq('user_id', userId)
    .maybeSingle();
  if (!subscription) redirect('/billing');

  let checkout: Stripe.Checkout.Session | null = null;
  try {
    checkout = await stripe.checkout.sessions.retrieve(session_id);
  } catch {
    checkout = null;
  }

  if (
    !checkout ||
    checkout.status !== 'complete' ||
    checkout.customer !== subscription.stripe_customer_id
  ) {
    redirect('/billing');
  }

  if (!subscription.status || !PRO_STATUSES.includes(subscription.status)) {
    return <PlanActivationListener userId={userId} />;
  }

  return (
    <section className='space-y-3 rounded-xl border p-6'>
      <h1 className='font-heading text-2xl font-semibold'>
        You&apos;re on Pro
      </h1>
      <p className='text-muted-foreground'>
        Unlimited companions and 300 voice minutes a month are now unlocked.
      </p>
      <Link href='/dashboard' className='underline'>
        Go to your dashboard
      </Link>
    </section>
  );
}
