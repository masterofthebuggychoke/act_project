export type Visibility = "inherit" | "public" | "private";
export type PageKey = "compass" | "manual" | "cv" | "nostalgia" | "capsule";

export interface SiteSettings {
  site_title: string;
  tagline: string;
  tagline_ko: string;
  owner_name: string;
  timezone: string;
  visibility: Record<PageKey, boolean>;
  updated_at?: string;
}

export interface CompassEntry {
  id: string;
  section: string;
  title: string;
  body: string;
  sort_order: number;
  visibility: Visibility;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ManualCategory {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  sort_order: number;
  visibility: Visibility;
}

export interface ManualEntry {
  id: string;
  category_id: string;
  title: string;
  body: string;
  sort_order: number;
  bookmarked: boolean;
  visibility: Visibility;
  created_at: string;
  updated_at: string;
}

export interface CvProfile {
  about: string;
  interests: string[];
  contact: Record<string, string>;
  pdf_path: string | null;
  pdf_name: string | null;
  pdf_updated_at: string | null;
}

export type CvSection = "education" | "research" | "skills" | "publications" | "awards";
export interface CvItem {
  id: string;
  section: CvSection;
  title: string;
  organization: string;
  period: string;
  description: string;
  url: string;
  sort_order: number;
  visibility: Visibility;
}

export interface MediaItem {
  path: string;
  type: "image" | "video";
  caption?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  period: string;
  summary: string;
  purpose: string;
  problem: string;
  approach: string;
  technologies: string[];
  results: string;
  learnings: string;
  links: { label: string; url: string }[];
  media: MediaItem[];
  sort_order: number;
  visibility: Visibility;
}

export interface Memory {
  id: string;
  title: string;
  memory_date: string | null;
  place: string;
  category: string;
  situation: string;
  feelings: string;
  why_precious: string;
  music_url: string;
  photos: string[];
  video_path: string | null;
  bookmarked: boolean;
  visibility: Visibility;
  created_at: string;
  updated_at: string;
}

export interface Letter {
  id: string;
  title: string;
  status: "draft" | "sealed";
  written_on: string;
  open_on: string | null;
  timezone: string;
  open_at: string | null;
  sealed_at: string | null;
  opened_at: string | null;
  notify_email: boolean;
  notify_address: string;
  email_full_content: boolean;
  notification_status: string;
  notification_attempts: number;
  notification_last_error: string | null;
  notification_sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LetterContent {
  letter_id: string;
  body: string;
  photos: string[];
}

export type ActionResult = { error?: string; ok?: boolean; message?: string } | null | undefined;
