create type public.subscription_status as enum (
    'incomplete',
    'incomplete_expired',
    'trialing',
    'active',
    'past_due',
    'unpaid',
    'canceled',
    'paused'
);


create table public.subscriptions (
    user_id uuid primary key references public.profiles (id) on delete cascade,
    stripe_customer_id text not null unique,
    stripe_subscription_id text unique,
    status public.subscription_status,
    price_id text,
    current_period_end timestamptz,
    cancel_at_period_end boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "Users can view their subscriptions"
on public.subscriptions for select
to authenticated
using ( (select auth.uid()) = user_id );
