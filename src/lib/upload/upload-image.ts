import { getSupabaseClient } from "@/lib/supabase/client";
import { UploadErrorException } from "./upload-error";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_GIF_SIZE = 5 * 1024 * 1024; // GIFs animados: 5 MB para o card carregar rápido
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const STORAGE_BUCKET = "images";

export function validateImageFile(file: File): void {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new UploadErrorException(
      "INVALID_FILE_TYPE",
      "Tipo de arquivo inválido. Envie uma imagem JPEG, PNG, WebP ou GIF.",
    );
  }
  const limit = file.type === "image/gif" ? MAX_GIF_SIZE : MAX_FILE_SIZE;
  if (file.size > limit) {
    throw new UploadErrorException(
      "FILE_TOO_LARGE",
      file.type === "image/gif"
        ? "O GIF excede o tamanho máximo permitido de 5 MB. Comprima ou encurte a animação."
        : "A imagem excede o tamanho máximo permitido de 10 MB.",
    );
  }
}

export async function uploadImage(file: File): Promise<string> {
  validateImageFile(file);

  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new UploadErrorException(
      "STORAGE_NOT_CONFIGURED",
      "O acesso ao armazenamento não está configurado.",
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileName = `${crypto.randomUUID()}-${safeName}`;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(fileName, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    throw new UploadErrorException("UPLOAD_FAILED", error.message ?? "Falha ao enviar a imagem.");
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
}
