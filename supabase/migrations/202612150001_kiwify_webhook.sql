-- Liberação automática via webhook da Kiwify (15 dez 2026).
-- profiles ganha a data até quando o acesso pago vale e a referência da
-- assinatura; kiwify_webhook_events guarda cada evento processado para
-- idempotência (order_id + tipo do evento).

-- Primeiro, adicionar colunas se ainda não existirem
alter table public.profiles
  add column if not exists access_until timestamptz,
  add column if not exists kiwify_subscription_id text,
  add column if not exists kiwify_customer_email text;

create index if not exists profiles_kiwify_subscription_idx
  on public.profiles (kiwify_subscription_id);

-- Atualizar a função has_prompt_access para as três regras de autorização:
-- 1. Administrador tem acesso direto
-- 2. Usuário aprovado manualmente tem acesso
-- 3. Usuário com pagamento confirmado pela Kiwify tem acesso
create or replace function public.has_prompt_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
    -- Regra 1: Administrador tem acesso direto e permanente
    and (role != 'admin'
      -- Regra 2: Usuário aprovado manualmente (sem depender de pagamento)
      or access_status = 'approved'
      -- Regra 3: Pagamento confirmado pela Kiwify (access_until válido ou payment_status pago)
      or (access_until is not null and access_until > now())
      or payment_status = 'paid'
    )
  );
$$;
