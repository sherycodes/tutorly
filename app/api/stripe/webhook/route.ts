import { Enums } from '@/lib/database.types';
import { stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import Stripe from 'stripe';

const SUBSCRIPTION_EVENTS = new Set([
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
]);

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');
  if (!signature) return new Response('Missing signature', { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }

  if (!SUBSCRIPTION_EVENTS.has(event.type)) {
    return Response.json({ received: true });
  }

  const eventSubscription = event.data.object as Stripe.Subscription;
  const subscription = await stripe.subscriptions.retrieve(
    eventSubscription.id,
  );
  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer.id;
  const item = subscription.items.data[0];

  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      stripe_subscription_id: subscription.id,
      price_id: item?.price.id ?? null,
      status: subscription.status as Enums<'subscription_status'>,
      current_period_end: item.current_period_end
        ? new Date(item.current_period_end * 1000).toISOString()
        : null,
      current_period_start: item.current_period_start
        ? new Date(item.current_period_start * 1000).toISOString()
        : null,
      cancel_at_period_end:
        subscription.cancel_at_period_end || subscription.cancel_at !== null,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)
    .select('user_id');

  if (error) {
    console.error('Stripe webhook update failed:', error.message);
    return new Response('Update failed', { status: 500 });
  }

  if (data.length === 0) {
    console.error(
      'Stripe webhook: no subscription row for customer',
      customerId,
    );
  }

  return Response.json({ received: true });
}
