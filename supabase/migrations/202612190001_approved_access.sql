-- Aprovado pelo admin já acessa os prompts (pagamento não bloqueia mais a leitura).
-- Recria as policies de leitura trocando "approved + paid" por somente "approved".
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname, qual
    from pg_policies
    where schemaname = 'public'
      and qual ilike '%payment_status%'
  loop
    execute format('drop policy %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    execute format(
      'create policy %I on %I.%I for select to authenticated using (%s)',
      pol.policyname, pol.schemaname, pol.tablename,
      regexp_replace(pol.qual, 'and\s+payment_status\s*=\s*''paid''', '', 'gi')
    );
  end loop;
end $$;
