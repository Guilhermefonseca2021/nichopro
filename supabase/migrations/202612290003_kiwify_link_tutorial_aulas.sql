-- Desenho final 29/12/2026: e-mail pela Kiwify com link + senha fixa
-- inicial (BUYER_FIXED_PASSWORD). SEM Resend, SEM senha randômica,
-- SEM e-mail do Supabase. Idempotente; rodar ANTES do deploy, depois
-- da 202612290001 e da 202612290002.
--
-- 1. Remove a fila de e-mail do patch 1 (email_outbox) se ela chegou
--    a ser criada. Só continha e-mails de acesso enfileirados; o
--    acesso agora é comunicado pela Kiwify.
-- 2. Tabela aulas (metadados do Tutorial) + bucket privado 'aulas'.
--    Upload direto navegador -> Storage via signed upload URL (só
--    admin, assinado pelo servidor); leitura por signed URL direto do
--    Storage/CDN. Nenhum byte de vídeo passa pelo Next/Vercel.
--    RLS fechada: só service_role lê/escreve metadados e objetos;
--    cliente/admin acessam pelas APIs do servidor + signed URLs.

drop table if exists public.email_outbox;

create table if not exists public.aulas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(btrim(titulo)) between 2 and 160),
  descricao text not null default '',
  storage_path text not null unique,
  poster_path text,
  ordem integer not null default 0,
  publicado boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists aulas_publicado_ordem_idx
  on public.aulas (publicado, ordem, created_at);

alter table public.aulas enable row level security;
revoke all on table public.aulas from public, anon, authenticated;
grant all on table public.aulas to service_role;

-- Bucket privado das aulas: MP4/WebM (+ poster), teto 200 MB por
-- arquivo (o mesmo limite validado no servidor antes de assinar).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'aulas',
  'aulas',
  false,
  209715200,
  array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Sem policies para anon/authenticated em storage.objects no bucket
-- 'aulas': upload só com signed upload URL assinada pelo servidor
-- (admin) e leitura só com signed URL. Policies antigas, se existirem
-- com estes nomes, são removidas para não abrir o bucket.
drop policy if exists "Aulas public read" on storage.objects;
drop policy if exists "Aulas authenticated upload" on storage.objects;
drop policy if exists "Aulas authenticated read" on storage.objects;

-- Verificação rápida (opcional):
-- select id, titulo, ordem, publicado from public.aulas order by ordem;
-- select id, public, file_size_limit from storage.buckets where id = 'aulas';
