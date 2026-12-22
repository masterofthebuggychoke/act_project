import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { PageKey, SiteSettings } from "@/lib/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  site_title: "Personal Life Archive",
  tagline: "A place to remember, reflect, recover, and grow.",
  tagline_ko: "과거를 기억하고, 현재를 돌아보며, 다시 회복하고 성장하는 공간.",
  owner_name: "",
  timezone: "Asia/Seoul",
  visibility: { compass: false, manual: false, cv: true, nostalgia: false, capsule: false },
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (!data) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...data, visibility: { ...DEFAULT_SETTINGS.visibility, ...(data.visibility ?? {}) } };
});

export const PAGE_LABELS: Record<PageKey, string> = {
  compass: "Life Compass",
  manual: "Life Manual",
  cv: "My CV",
  nostalgia: "Nostalgia",
  capsule: "Time Capsule",
};
