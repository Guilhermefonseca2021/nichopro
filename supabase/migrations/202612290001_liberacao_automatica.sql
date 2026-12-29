-- Liberação automática pós-compra (29 dez 2026).
-- Idempotente: pode rodar mais de uma vez e também num banco onde as
-- migrations anteriores do webhook já rodaram. Rodar ANTES do deploy
-- deste patch (o webhook grava nas colunas/tabela novas e, sem elas,
-- responde 500 para a Kiwify reenviar depois — nada se perde, mas a
-- liberação só completa após a migration).
--
-- O que entra:
-- 1. profiles.plan / kiwify_product_id / kiwify_product_name
--    (plano comprado gravado na liberação).
-- 2. profiles.terms_accepted_at / terms_version
--    (aceite automático dos Termos no cadastro e na compra).
-- 3. email_outbox (fila do e-mail automático de acesso, dedupe_key única
--    = um e-mail por pedido, mesmo com reenvio do webhook).
-- 4. Reafirma colunas/tabela do webhook de 15/12 para o SQL combinado
--    funcionar mesmo se aquela migration não tiver rodado.

-- Pré-requisitos do webhook (202612150001), repetidos de forma idempotente.
alter table public.profiles
  add column if not exists access_until timestamptz,
  add column if not exists kiwify_subscription_id text,
  add column if not exists kiwify_customer_email text;

create table if not exists public.kiwify_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  order_id text,
  event_type text not null,
  status text not null default 'processing'
    check (status in ('processing', 'processed', 'failed')),
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

alter table public.kiwify_webhook_events enable row level security;
revoke all on table public.kiwify_webhook_events from public, anon, authenticated;
grant all on table public.kiwify_webhook_events to service_role;

-- 1+2. Plano/produto e aceite automático dos Termos.
alter table public.profiles
  add column if not exists plan text,
  add column if not exists kiwify_product_id text,
  add column if not exists kiwify_product_name text,
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists terms_version text;

create index if not exists profiles_plan_idx
  on public.profiles (plan);

create index if not exists profiles_kiwify_customer_email_idx
  on public.profiles (kiwify_customer_email);

-- 3. Outbox do e-mail de acesso.
create table if not exists public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique,
  recipient text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued'
    check (status in ('queued', 'sending', 'sent', 'failed')),
  attempts integer not null default 0,
  provider_id text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists email_outbox_status_idx
  on public.email_outbox (status, created_at);

alter table public.email_outbox enable row level security;

-- Sem políticas para anon/authenticated: só o servidor (service_role)
-- lê e escreve a fila de e-mails.
revoke all on table public.email_outbox from public, anon, authenticated;
grant all on table public.email_outbox to service_role;

-- Verificação rápida (opcional, rode depois e confira as colunas):
-- select column_name from information_schema.columns
-- where table_schema = 'public' and table_name = 'profiles'
--   and column_name in ('plan','kiwify_product_id','kiwify_product_name',
--                       'terms_accepted_at','terms_version','access_until');
-- select count(*) from public.email_outbox;
