-- Adiciona o status "expired" ao payment_status de profiles.
-- Contas com acesso pago expirado passam a usar payment_status = 'expired'
-- em vez de permanecer 'paid' indefinidamente.

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%payment_status%'
  ) then
    alter table public.profiles
      drop constraint public.profiles_payment_status_check;
  end if;
end $$;

alter table public.profiles
  add constraint profiles_payment_status_check
    check (payment_status in ('pending', 'paid', 'expired'));
