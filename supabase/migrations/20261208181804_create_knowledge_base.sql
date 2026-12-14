create extension if not exists vector with schema extensions;

create table public.companion_documents (
    id uuid primary key default gen_random_uuid(),
    companion_id uuid not null references public.companions (id) on delete cascade,
    user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
    name text not null,
    created_at timestamptz not null default now()
);

create table public.document_chunks (
    id uuid primary key default gen_random_uuid(),
    document_id uuid not null references public.companion_documents (id) on delete cascade,
    companion_id uuid not null references public.companions (id) on delete cascade,
    content text not null,
    chunk_index int not null check (chunk_index >= 0),
    embedding extensions.vector(1536) not null,

    unique (document_id, chunk_index)
);

create index on public.document_chunks using hnsw (embedding extensions.vector_cosine_ops);

alter table public.companion_documents enable row level security;
alter table public.document_chunks enable row level security;

create policy "Users can view documents of visible companions"
on public.companion_documents
for select
to authenticated
using (
  exists (
    select 1
    from public.companions c
    where c.id = companion_documents.companion_id
      and (c.is_public or c.user_id = (select auth.uid()))
  )
);

create policy "Owners can add documents to their companions"
on public.companion_documents
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.companions c
    where c.id = companion_documents.companion_id
      and c.user_id = (select auth.uid())
  )
);

create policy "Owners can delete their documents"
on public.companion_documents
for delete
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can view chunks of visible companions"
on public.document_chunks
for select
to authenticated
using (
  exists (
    select 1
    from public.companions c
    where c.id = document_chunks.companion_id
      and (c.is_public or c.user_id = (select auth.uid()))
  )
);

create policy "Owners can add chunks to their documents"
on public.document_chunks
for insert
to authenticated
with check (
  exists (
    select 1
    from public.companion_documents d
    where d.id = document_chunks.document_id
      and d.companion_id = document_chunks.companion_id
      and d.user_id = (select auth.uid())
  )
);


create or replace function public.match_companion_chunks(
  p_companion_id uuid,
  query_embedding extensions.vector(1536),
  match_count int default 5
)
returns table (
  id uuid,
  document_id uuid,
  chunk_index int,
  content text,
  similarity float
)
language sql
stable
set search_path = ''
as $$
  select
    dc.id,
    dc.document_id,
    dc.chunk_index,
    dc.content,
    1 - (dc.embedding operator(extensions.<=>) query_embedding) as similarity
  from public.document_chunks dc
  where dc.companion_id = p_companion_id
  order by dc.embedding operator(extensions.<=>) query_embedding
  limit match_count;
$$;



create or replace function 
public.add_companion_document(
  p_companion_id uuid,
  p_name text,
  p_chunks jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_document_id uuid;
begin
  insert into public.companion_documents(companion_id, name)
  values (p_companion_id, p_name)
  returning id into v_document_id;

  insert into public.document_chunks
  (companion_id, document_id, content, chunk_index, embedding)
  select
    p_companion_id,
    v_document_id,
    chunk.value ->> 'content',
    (chunk.ordinality - 1)::int,
    (chunk.value -> 'embedding')::text::extensions.vector(1536)
  from jsonb_array_elements(p_chunks) with ordinality as chunk;

  return v_document_id;
end;
$$;  