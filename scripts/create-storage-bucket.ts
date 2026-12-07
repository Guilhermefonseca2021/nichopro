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
  const { error } = await supabase.storage.createBucket("images", {
    public: true,
    fileSizeLimit: 10485760, // 10 MB
    allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"],
  });

  if (error) {
    if (error.message?.includes("already exists") || error.message?.includes("duplicate")) {
      console.log("Bucket 'images' já existe.");
    } else {
      console.error("Erro ao criar bucket:", error.message);
      process.exit(1);
    }
  } else {
    console.log("Bucket 'images' criado com sucesso.");
  }

  console.log("Agora execute este SQL no SQL Editor do Supabase para liberar o acesso:");
  console.log(`
create policy if not exists "Images are publicly accessible"
on storage.objects for select
using ( bucket_id = 'images' );

create policy if not exists "Authenticated users can upload images"
on storage.objects for insert
to authenticated
with check ( bucket_id = 'images' );
  `);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
