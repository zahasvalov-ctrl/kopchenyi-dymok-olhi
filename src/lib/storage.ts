import { createClient } from "@supabase/supabase-js";

export async function uploadProductImage(file: File) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) throw new Error("Допустимы только JPG, PNG или WEBP");
  if (file.size > 5 * 1024 * 1024) throw new Error("Размер изображения не должен превышать 5 МБ");
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Хранилище не настроено");
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `products/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(process.env.SUPABASE_STORAGE_BUCKET || "product-images").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from(process.env.SUPABASE_STORAGE_BUCKET || "product-images").getPublicUrl(path);
  return data.publicUrl;
}

export async function removeProductImage(url?: string | null) {
  if (!url || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const marker = `/storage/v1/object/public/${process.env.SUPABASE_STORAGE_BUCKET || "product-images"}/`;
  const path = url.split(marker)[1];
  if (!path) return;
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  await supabase.storage.from(process.env.SUPABASE_STORAGE_BUCKET || "product-images").remove([path]);
}
