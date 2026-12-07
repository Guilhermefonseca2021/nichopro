import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !secretKey) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY no .env");
  process.exit(1);
}

const supabase = createClient(url, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});

async function main() {
  // Tenta aplicar políticas via RPC (funciona se a função exec_sql existir)
  const sql = `
    create policy if not exists "Images are publicly accessible"
    on storage.objects for select
    using ( bucket_id = 'images' );

    create policy if not exists "Authenticated users can upload images"
    on storage.objects for insert
    to authenticated
    with check ( bucket_id = 'images' );
  `;

  const { error } = await supabase.rpc("exec_sql", { sql });

  if (error) {
    console.log(
      "Não foi possível aplicar políticas automaticamente. Execute este SQL no SQL Editor do Supabase Dashboard:",
    );
    console.log(sql);
    console.log("\nCaminho: Supabase Dashboard → SQL Editor → cole e execute:");
  } else {
    console.log("Políticas de storage aplicadas com sucesso.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
