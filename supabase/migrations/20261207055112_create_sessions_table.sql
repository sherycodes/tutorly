create type session_status as enum (
    'in_progress',
    'ended',
    'failed'
);

create table public.sessions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
    companion_id uuid not null references public.companions (id) on delete set null,
    companion_name text not null,
    vapi_call_id text unique,
    status public.session_status not null default 'in_progress',
    transcript jsonb,
    summary text,
    duration_seconds int not null default 0 check
    (duration_seconds >= 0),
    started_at timestamptz not null default now(),
    ended_at timestamptz 
);

create index idx_sessions_user_started on public.sessions (user_id, started_at desc);
create index idx_sessions_companion_id on public.sessions (companion_id);

alter table public.sessions enable row level security;

create policy "Users can view their sessions"
on public.sessions for select
to authenticated
using (( select auth.uid() ) = user_id );

create policy "Users can create a session"
on public.sessions for insert
to authenticated
with check ( 
    ( select auth.uid () ) = user_id
    and status = 'in_progress'
    and duration_seconds = 0
    and ended_at is null 
    and exists ( 
        select 1 from public.companions c 
        where c.id = companion_id 
            and (c.is_public or c.user_id = ( select auth.uid () ) ) 
        )
);
