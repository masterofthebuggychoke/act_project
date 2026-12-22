-- =====================================================================
-- Table privileges for the API roles.
-- Newer Supabase projects do not grant these automatically. Grants only
-- open the door to the tables; WHICH rows each visitor may read or change
-- is still decided by the row level security policies in 0001.
-- Safe to re-run.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Guests: read only (RLS still hides everything private).
grant select on
  public.site_settings, public.compass_entries, public.manual_categories, public.manual_entries,
  public.cv_profile, public.cv_items, public.projects, public.memories
to anon;

-- Logged-in owner: read/write; RLS restricts every write to the owner.
grant select, insert, update, delete on
  public.site_settings, public.compass_entries, public.manual_categories, public.manual_entries,
  public.cv_profile, public.cv_items, public.projects, public.memories,
  public.letters, public.letter_contents
to authenticated;
grant select on public.admins, public.content_revisions to authenticated;

-- Server-side scheduled job.
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Functions used inside access policies and by the site.
grant execute on function public.is_owner() to anon, authenticated;
grant execute on function public.page_public(text) to anon, authenticated;
grant execute on function public.can_read(text, text) to anon, authenticated;
grant execute on function public.seal_letter(uuid) to authenticated;
grant execute on function public.mark_letter_opened(uuid) to authenticated;

-- The email queue stays reserved for the server.
revoke all on function public.claim_due_letter_notifications(int, int) from public, anon, authenticated;
revoke all on function public.complete_letter_notification(uuid, boolean, text, int) from public, anon, authenticated;
grant execute on function public.claim_due_letter_notifications(int, int) to service_role;
grant execute on function public.complete_letter_notification(uuid, boolean, text, int) to service_role;
