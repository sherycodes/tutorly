'use server';

import { PRO_STATUSES } from '@/lib/constants';
import { stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export const createCheckoutSession = async () => {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();

  const userId = data?.claims.sub;
  const email = data?.claims.email;
  if (!userId || !email) redirect('/sign-in');

  const { data: existing } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id, status')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing?.status && PRO_STATUSES.includes(existing.status)) {
    redirect('/billing');
  }

  let customerId = existing?.stripe_customer_id;

  if (!existing) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', userId)
      .maybeSingle();

    const customer = await stripe.customers.create({
      name: profile?.full_name ?? undefined,
      email,
      metadata: { userId },
    });

    customerId = customer.id;

    const { error } = await createAdminClient()
      .from('subscriptions')
      .insert({ user_id: userId, stripe_customer_id: customerId });

    if (error) throw new Error(`Could not save customer: ${error.message}`);
  }

  const origin = (await headers()).get('origin');

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [
      {
        price: process.env.STRIPE_PRO_PRICE_ID,
        quantity: 1,
      },
    ],
    success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/billing`,
    subscription_data: { metadata: { userId } },
  });

  if (!session.url) throw new Error('Stripe did not return a checkout URL');
  redirect(session.url);
};

export const createPortalSession = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;

  if (!userId) {
    redirect('/sign-in');
  }

  const { data: subscription, error } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw new Error('Could not open billing settings. Please try again.');
  }

  if (!subscription) {
    redirect('/billing');
  }

  const origin = (await headers()).get('origin');

  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripe_customer_id,
    return_url: `${origin}/billing`,
  });

  redirect(session.url);
};
