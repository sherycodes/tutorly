insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('companion-documents', 'companion-documents', false, 5242880, array['application/pdf']);

create policy "Allow users to upload to their own folder"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'companion-documents' and
  (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Individual user access"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'companion-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their own files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'companion-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

alter table public.companion_documents
  add column storage_path text,
  add column file_size int;

drop function public.add_companion_document(uuid, text, jsonb);

create function public.add_companion_document(
  p_companion_id uuid,
  p_name text,
  p_chunks jsonb,
  p_storage_path text default null,
  p_file_size int default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_document_id uuid;
begin
  insert into public.companion_documents (companion_id, name, storage_path, file_size)
  values (p_companion_id, p_name, p_storage_path, p_file_size)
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
