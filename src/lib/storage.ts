import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";

export function publicMediaUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/public-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Short-lived signed URLs, created under the visitor's own session (so storage RLS applies). */
export async function signedUrls(
  supabase: SupabaseClient,
  bucket: "private-media" | "letters",
  paths: string[],
  expiresIn = 60 * 60,
): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await supabase.storage.from(bucket).createSignedUrls(unique, expiresIn);
  const out: Record<string, string> = {};
  data?.forEach((d) => {
    if (d.path && d.signedUrl) out[d.path] = d.signedUrl;
  });
  return out;
}

export function isVideo(path: string) {
  return /\.(mp4|mov|webm|m4v|ogg)$/i.test(path);
}
