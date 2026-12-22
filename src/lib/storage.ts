import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";

/** Paths starting with "/" are files bundled in /public (demo content); others live in Supabase Storage. */
const isStatic = (path: string) => path.startsWith("/");

export function publicMediaUrl(path: string) {
  if (isStatic(path)) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/public-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Short-lived signed URLs, created under the visitor's own session (so storage RLS applies). */
export async function signedUrls(
  supabase: SupabaseClient,
  bucket: "private-media" | "letters",
  paths: string[],
  expiresIn = 60 * 60,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const p of paths) if (p && isStatic(p)) out[p] = p;
  const unique = [...new Set(paths.filter((p) => p && !isStatic(p)))];
  if (!unique.length) return out;
  const { data } = await supabase.storage.from(bucket).createSignedUrls(unique, expiresIn);
  data?.forEach((d) => {
    if (d.path && d.signedUrl) out[d.path] = d.signedUrl;
  });
  return out;
}

export function isVideo(path: string) {
  return /\.(mp4|mov|webm|m4v|ogg)$/i.test(path);
}
