import type { SupabaseClient } from "@supabase/supabase-js";
import { signedUrls } from "@/lib/storage";
import type { Memory } from "@/lib/types";

export const MEMORY_CATEGORIES = ["Travel", "Friends", "Family", "Achievements", "Everyday Life", "University"];

export type MemoryView = Memory & { photoUrls: string[]; videoUrl: string | null };

export async function withMedia(supabase: SupabaseClient, memories: Memory[]): Promise<MemoryView[]> {
  const urls = await signedUrls(
    supabase,
    "private-media",
    memories.flatMap((m) => [...m.photos, ...(m.video_path ? [m.video_path] : [])]),
  );
  return memories.map((m) => ({
    ...m,
    photoUrls: m.photos.map((p) => urls[p]).filter(Boolean),
    videoUrl: m.video_path ? urls[m.video_path] ?? null : null,
  }));
}
