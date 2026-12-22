import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const TABLES = [
  "site_settings",
  "compass_entries",
  "manual_categories",
  "manual_entries",
  "cv_profile",
  "cv_items",
  "projects",
  "memories",
  "letters",
  "letter_contents",
  "content_revisions",
] as const;

/** Owner-only JSON backup, read under the owner's own session (RLS applies). */
export async function GET() {
  const viewer = await getViewer();
  if (!viewer.isOwner) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const supabase = await createClient();
  const out: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    note:
      "Sealed letters whose open date has not arrived are exported without their body (the database does not release it). Media files are listed by storage path; download them from Supabase Storage for a full backup.",
  };
  for (const t of TABLES) {
    const { data, error } = await supabase.from(t).select("*").limit(10000);
    out[t] = error ? { error: error.message } : data;
  }
  const storage: Record<string, string[]> = {};
  for (const bucket of ["public-media", "private-media"]) {
    const paths: string[] = [];
    const walk = async (prefix: string, depth: number) => {
      const { data } = await supabase.storage.from(bucket).list(prefix, { limit: 1000 });
      for (const f of data ?? []) {
        const p = prefix ? `${prefix}/${f.name}` : f.name;
        if (f.id) paths.push(p);
        else if (depth < 3) await walk(p, depth + 1);
      }
    };
    await walk("", 0);
    storage[bucket] = paths;
  }
  out.storage = storage;
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="life-archive-backup-${stamp}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
