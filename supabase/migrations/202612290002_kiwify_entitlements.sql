-- Direitos de compra por e-mail (29 dez 2026, patch 2).
-- Idempotente. Rodar ANTES do deploy do patch 2 (depois da
-- 202612290001_liberacao_automatica.sql).
--
-- kiwify_entitlements é a fonte da verdade de "qual e-mail comprou",
-- independente de existir conta: o webhook da Kiwify grava aqui
-- PRIMEIRO, e quem criar conta depois com o mesmo e-mail é liberado
-- automaticamente (cadastro ou reconciliação no dashboard).
-- Compradores antigos entram pelo SQL de backfill
-- (nichopro-backfill-compradores.sql), com source='backfill'.
--
-- Um direito por (e-mail normalizado + produto): o evento mais recente
-- daquele produto vence; produtos diferentes coexistem.
-- RLS fechada: só service_role (webhook/servidor) lê e escreve.

create table if not exists public.kiwify_entitlements (
  id uuid primary key default gen_random_uuid(),
  email text not null
    check (email = lower(btrim(email)) and position('@' in email) > 1),
  product_key text not null default '',
  product_id text,
  product_name text,
  plan text,
  order_id text,
  subscription_id text,
  status text not null
    check (status in ('approved', 'cancelled', 'refunded', 'chargeback')),
  access_until timestamptz,
  source text not null default 'webhook'
    check (source in ('webhook', 'backfill')),
  last_event_type text not null default 'order_approved',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, product_key)
);

create index if not exists kiwify_entitlements_email_idx
  on public.kiwify_entitlements (email);

create index if not exists kiwify_entitlements_status_idx
  on public.kiwify_entitlements (status, access_until);

alter table public.kiwify_entitlements enable row level security;

-- Sem políticas para anon/authenticated: só o servidor (service_role)
-- e o SQL do dono gravam direitos de compra.
revoke all on table public.kiwify_entitlements from public, anon, authenticated;
grant all on table public.kiwify_entitlements to service_role;

-- Verificação rápida (opcional):
-- select email, product_key, plan, status, access_until, source
-- from public.kiwify_entitlements order by updated_at desc limit 20;
