create table public.bookmarks (
    companion_id uuid not null references public.companions (id) on delete cascade,
    user_id      uuid not null default auth.uid () references public.profiles (id) on delete cascade,
    created_at   timestamptz not null default now (),
    primary key (companion_id, user_id) 
);

create index idx_bookmarks_user_id on public.bookmarks (user_id);

alter table public.bookmarks enable row level security;

create policy "Users can view their bookmarks." 
on public.bookmarks for select 
to authenticated 
using ( ( select auth.uid () ) = user_id );

create policy "Users can create a bookmark." 
on public.bookmarks for insert 
to authenticated 
with check ( 
    ( select auth.uid () ) = user_id 
    and exists ( 
        select 1 from public.companions c 
        where c.id = companion_id 
            and (c.is_public or c.user_id = ( select auth.uid () ) ) 
        )
);

create policy "Users can delete a bookmark." 
on public.bookmarks for delete 
to authenticated 
using ( ( select auth.uid () ) = user_id );