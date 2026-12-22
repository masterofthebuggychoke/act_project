import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const getViewer = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, isOwner: false };
  const { data } = await supabase.rpc("is_owner");
  return { user, isOwner: data === true };
});

/** For server actions and owner-only pages. RLS enforces the same rule in the database. */
export async function requireOwner(next = "/") {
  const viewer = await getViewer();
  if (!viewer.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!viewer.isOwner) redirect("/login?error=not-owner");
  return viewer;
}
