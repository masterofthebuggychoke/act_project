-- =====================================================================
-- Personal Life Archive — schema, access policies, storage, history
-- Run in Supabase SQL Editor (or `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Owner
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "admins: read own row" on public.admins
  for select using (user_id = auth.uid());

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Site settings (single row)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id          int primary key default 1 check (id = 1),
  site_title  text not null default 'Personal Life Archive',
  tagline     text not null default 'A place to remember, reflect, recover, and grow.',
  tagline_ko  text not null default '과거를 기억하고, 현재를 돌아보며, 다시 회복하고 성장하는 공간.',
  owner_name  text not null default '',
  timezone    text not null default 'Asia/Seoul',
  -- page-level visibility; true = public
  visibility  jsonb not null default
    '{"compass":false,"manual":false,"cv":true,"nostalgia":false,"capsule":false}'::jsonb,
  updated_at  timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict do nothing;
alter table public.site_settings enable row level security;
create policy "settings: anyone reads" on public.site_settings for select using (true);
create policy "settings: owner updates" on public.site_settings for update
  using (public.is_owner()) with check (public.is_owner());

create or replace function public.page_public(p_page text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select (visibility ->> p_page)::boolean from public.site_settings where id = 1), false);
$$;

-- Item visibility: 'inherit' follows the page, 'public' / 'private' override it.
create or replace function public.can_read(p_page text, p_visibility text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_owner()
      or p_visibility = 'public'
      or (p_visibility = 'inherit' and public.page_public(p_page));
$$;

-- ---------------------------------------------------------------------
-- Generic helpers: updated_at + revision history
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;

create table if not exists public.content_revisions (
  id          bigserial primary key,
  table_name  text not null,
  row_id      text not null,
  action      text not null check (action in ('create','update','delete')),
  snapshot    jsonb not null,
  changed_at  timestamptz not null default now()
);
create index if not exists content_revisions_row_idx on public.content_revisions (table_name, row_id, changed_at desc);
alter table public.content_revisions enable row level security;
create policy "revisions: owner reads" on public.content_revisions for select using (public.is_owner());

-- Stores the state *after* each change (and the last state on delete),
-- so the full timeline of a row can be read back in order.
create or replace function public.record_revision()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into public.content_revisions (table_name, row_id, action, snapshot)
    values (tg_table_name, old.id::text, 'delete', to_jsonb(old));
    return old;
  elsif tg_op = 'UPDATE' then
    if to_jsonb(new) - 'updated_at' = to_jsonb(old) - 'updated_at' then return new; end if;
    insert into public.content_revisions (table_name, row_id, action, snapshot)
    values (tg_table_name, new.id::text, 'update', to_jsonb(new));
    return new;
  else
    insert into public.content_revisions (table_name, row_id, action, snapshot)
    values (tg_table_name, new.id::text, 'create', to_jsonb(new));
    return new;
  end if;
end; $$;

-- ---------------------------------------------------------------------
-- Life Compass
-- ---------------------------------------------------------------------
create table if not exists public.compass_entries (
  id          uuid primary key default gen_random_uuid(),
  section     text not null,
  title       text not null default '',
  body        text not null default '',
  sort_order  int  not null default 0,
  visibility  text not null default 'inherit' check (visibility in ('inherit','public','private')),
  archived_at timestamptz,               -- retired directions stay, never deleted by default
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Life Manual
-- ---------------------------------------------------------------------
create table if not exists public.manual_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  subtitle    text not null default '',
  sort_order  int  not null default 0,
  visibility  text not null default 'inherit' check (visibility in ('inherit','public','private')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.manual_entries (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.manual_categories on delete restrict,
  title       text not null,
  body        text not null default '',
  sort_order  int  not null default 0,
  bookmarked  boolean not null default false,
  visibility  text not null default 'inherit' check (visibility in ('inherit','public','private')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- My CV
-- ---------------------------------------------------------------------
create table if not exists public.cv_profile (
  id              int primary key default 1 check (id = 1),
  about           text not null default '',
  interests       text[] not null default array[
                    'Robotics','Vision-Language-Action Models','Physical AI',
                    'Autonomous Driving','Embodied AI'],
  contact         jsonb not null default '{}'::jsonb,   -- {email, github, linkedin, scholar, website, location}
  pdf_path        text,
  pdf_name        text,
  pdf_updated_at  timestamptz,
  updated_at      timestamptz not null default now()
);
insert into public.cv_profile (id) values (1) on conflict do nothing;

create table if not exists public.cv_items (
  id           uuid primary key default gen_random_uuid(),
  section      text not null check (section in ('education','research','skills','publications','awards')),
  title        text not null,
  organization text not null default '',
  period       text not null default '',
  description  text not null default '',
  url          text not null default '',
  sort_order   int  not null default 0,
  visibility   text not null default 'inherit' check (visibility in ('inherit','public','private')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.projects (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  period       text not null default '',
  summary      text not null default '',
  purpose      text not null default '',
  problem      text not null default '',
  approach     text not null default '',
  technologies text[] not null default '{}',
  results      text not null default '',
  learnings    text not null default '',
  links        jsonb not null default '[]'::jsonb,   -- [{label,url}]
  media        jsonb not null default '[]'::jsonb,   -- [{path,type,caption}]  (bucket: public-media)
  sort_order   int  not null default 0,
  visibility   text not null default 'inherit' check (visibility in ('inherit','public','private')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Nostalgia
-- ---------------------------------------------------------------------
create table if not exists public.memories (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  memory_date  date,
  place        text not null default '',
  category     text not null default 'Everyday Life',
  situation    text not null default '',
  feelings     text not null default '',
  why_precious text not null default '',
  music_url    text not null default '',
  photos       text[] not null default '{}',   -- paths in bucket private-media
  video_path   text,
  bookmarked   boolean not null default false,
  visibility   text not null default 'inherit' check (visibility in ('inherit','public','private')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Time Capsule
--   letters          : metadata (title, dates) — readable by the owner at all times
--   letter_contents  : body + photos — readable only when draft or open_at has passed
-- Letter content is deliberately NOT recorded in content_revisions.
-- ---------------------------------------------------------------------
create table if not exists public.letters (
  id                       uuid primary key default gen_random_uuid(),
  title                    text not null default '',
  status                   text not null default 'draft' check (status in ('draft','sealed')),
  written_on               date not null default (now() at time zone 'Asia/Seoul')::date,
  open_on                  date,                -- local calendar date chosen by the writer
  timezone                 text not null default 'Asia/Seoul',
  open_at                  timestamptz,         -- = open_on 00:00 in `timezone`, as an absolute instant
  sealed_at                timestamptz,
  opened_at                timestamptz,
  notify_email             boolean not null default false,
  notify_address           text not null default '',
  email_full_content       boolean not null default false,
  notification_status      text not null default 'none'
                           check (notification_status in ('none','pending','sending','sent','retrying','failed')),
  notification_attempts    int not null default 0,
  notification_last_error  text,
  notification_locked_at   timestamptz,
  notification_sent_at     timestamptz,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);
create index if not exists letters_due_idx on public.letters (open_at) where status = 'sealed' and notify_email and notification_sent_at is null;

create table if not exists public.letter_contents (
  letter_id  uuid primary key references public.letters on delete cascade,
  body       text not null default '',
  photos     text[] not null default '{}',     -- paths in bucket letters: {letter_id}/...
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['site_settings','compass_entries','manual_categories','manual_entries',
                           'cv_profile','cv_items','projects','memories','letters','letter_contents']
  loop
    execute format('drop trigger if exists %I_touch on public.%I', t, t);
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
  foreach t in array array['site_settings','compass_entries','manual_categories','manual_entries',
                           'cv_profile','cv_items','projects','memories']
  loop
    execute format('drop trigger if exists %I_history on public.%I', t, t);
    execute format('create trigger %I_history after insert or update or delete on public.%I for each row execute function public.record_revision()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Row level security for content tables
-- ---------------------------------------------------------------------
alter table public.compass_entries   enable row level security;
alter table public.manual_categories enable row level security;
alter table public.manual_entries    enable row level security;
alter table public.cv_profile        enable row level security;
alter table public.cv_items          enable row level security;
alter table public.projects          enable row level security;
alter table public.memories          enable row level security;
alter table public.letters           enable row level security;
alter table public.letter_contents   enable row level security;

create policy "compass: read"  on public.compass_entries for select using (public.can_read('compass', visibility));
create policy "compass: write" on public.compass_entries for all using (public.is_owner()) with check (public.is_owner());

create policy "manual cats: read"  on public.manual_categories for select using (public.can_read('manual', visibility));
create policy "manual cats: write" on public.manual_categories for all using (public.is_owner()) with check (public.is_owner());
create policy "manual: read"  on public.manual_entries for select using (
  public.can_read('manual', visibility)
  and exists (select 1 from public.manual_categories c where c.id = category_id));  -- category must be readable too
create policy "manual: write" on public.manual_entries for all using (public.is_owner()) with check (public.is_owner());

create policy "cv profile: read"  on public.cv_profile for select using (public.can_read('cv', 'inherit'));
create policy "cv profile: write" on public.cv_profile for update using (public.is_owner()) with check (public.is_owner());
create policy "cv items: read"  on public.cv_items for select using (public.can_read('cv', visibility));
create policy "cv items: write" on public.cv_items for all using (public.is_owner()) with check (public.is_owner());
create policy "projects: read"  on public.projects for select using (public.can_read('cv', visibility));
create policy "projects: write" on public.projects for all using (public.is_owner()) with check (public.is_owner());

create policy "memories: read"  on public.memories for select using (public.can_read('nostalgia', visibility));
create policy "memories: write" on public.memories for all using (public.is_owner()) with check (public.is_owner());

-- Letters: owner only, never public.
create policy "letters: owner reads"   on public.letters for select using (public.is_owner());
create policy "letters: owner creates" on public.letters for insert
  with check (public.is_owner() and status = 'draft');
-- Only drafts can be edited directly; sealing/opening happen through functions below.
create policy "letters: owner edits drafts" on public.letters for update
  using (public.is_owner() and status = 'draft')
  with check (public.is_owner() and status = 'draft');
create policy "letters: owner deletes" on public.letters for delete using (public.is_owner());

create policy "letter contents: readable when draft or due" on public.letter_contents for select using (
  public.is_owner() and exists (
    select 1 from public.letters l
    where l.id = letter_id and (l.status = 'draft' or l.open_at <= now())));
create policy "letter contents: insert into drafts" on public.letter_contents for insert with check (
  public.is_owner() and exists (select 1 from public.letters l where l.id = letter_id and l.status = 'draft'));
create policy "letter contents: edit drafts" on public.letter_contents for update
  using (public.is_owner() and exists (select 1 from public.letters l where l.id = letter_id and l.status = 'draft'))
  with check (public.is_owner() and exists (select 1 from public.letters l where l.id = letter_id and l.status = 'draft'));

-- Seal: validates and freezes the letter. After this, RLS blocks every edit
-- and hides the content until open_at.
create or replace function public.seal_letter(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare l public.letters;
begin
  if not public.is_owner() then raise exception 'not allowed'; end if;
  select * into l from public.letters where id = p_id for update;
  if not found then raise exception 'letter not found'; end if;
  if l.status <> 'draft' then raise exception 'letter is already sealed'; end if;
  if l.open_at is null or l.open_at <= now() then raise exception 'open date must be in the future'; end if;
  if coalesce(trim(l.title), '') = '' then raise exception 'title is required'; end if;
  if not exists (select 1 from public.letter_contents c where c.letter_id = p_id and trim(c.body) <> '') then
    raise exception 'letter body is empty';
  end if;
  if l.notify_email and coalesce(trim(l.notify_address), '') = '' then
    raise exception 'notification email address is required';
  end if;
  update public.letters
     set status = 'sealed', sealed_at = now(),
         notification_status = case when l.notify_email then 'pending' else 'none' end
   where id = p_id;
end; $$;

create or replace function public.mark_letter_opened(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'not allowed'; end if;
  update public.letters set opened_at = coalesce(opened_at, now())
   where id = p_id and status = 'sealed' and open_at <= now();
end; $$;

-- Guard against anything (even the service role) rewriting a sealed letter's dates.
create or replace function public.protect_sealed_letter()
returns trigger language plpgsql as $$
begin
  if old.status = 'sealed' then
    if new.status <> 'sealed' or new.open_at is distinct from old.open_at
       or new.open_on is distinct from old.open_on or new.title is distinct from old.title then
      raise exception 'sealed letters cannot be modified';
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists letters_protect on public.letters;
create trigger letters_protect before update on public.letters
  for each row execute function public.protect_sealed_letter();

create or replace function public.protect_sealed_content()
returns trigger language plpgsql as $$
begin
  if exists (select 1 from public.letters l where l.id = old.letter_id and l.status = 'sealed') then
    raise exception 'sealed letters cannot be modified';
  end if;
  return new;
end; $$;
drop trigger if exists letter_contents_protect on public.letter_contents;
create trigger letter_contents_protect before update on public.letter_contents
  for each row execute function public.protect_sealed_content();

-- ---------------------------------------------------------------------
-- Email notification queue (called only by the server-side cron job with the
-- service role key). FOR UPDATE SKIP LOCKED + a lock timestamp prevent two
-- concurrent runs from sending the same email.
-- ---------------------------------------------------------------------
create or replace function public.claim_due_letter_notifications(p_limit int default 20, p_max_attempts int default 5)
returns setof public.letters language plpgsql security definer set search_path = public as $$
begin
  return query
  with due as (
    select id from public.letters
     where status = 'sealed' and notify_email and open_at <= now()
       and notification_sent_at is null
       and notification_attempts < p_max_attempts
       and (notification_locked_at is null or notification_locked_at < now() - interval '15 minutes')
     order by open_at
     limit p_limit
     for update skip locked
  )
  update public.letters l
     set notification_locked_at = now(),
         notification_attempts  = l.notification_attempts + 1,
         notification_status    = 'sending'
    from due where l.id = due.id
  returning l.*;
end; $$;

create or replace function public.complete_letter_notification(p_id uuid, p_ok boolean, p_error text default null, p_max_attempts int default 5)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.letters
     set notification_locked_at = null,
         notification_sent_at   = case when p_ok then now() else notification_sent_at end,
         notification_last_error = case when p_ok then null else left(p_error, 1000) end,
         notification_status    = case when p_ok then 'sent'
                                       when notification_attempts >= p_max_attempts then 'failed'
                                       else 'retrying' end
   where id = p_id;
end; $$;

revoke all on function public.claim_due_letter_notifications(int, int) from public, anon, authenticated;
revoke all on function public.complete_letter_notification(uuid, boolean, text, int) from public, anon, authenticated;
grant execute on function public.claim_due_letter_notifications(int, int) to service_role;
grant execute on function public.complete_letter_notification(uuid, boolean, text, int) to service_role;

-- ---------------------------------------------------------------------
-- Storage
--   public-media  : CV PDF, project images/videos (public read)
--   private-media : memories/{memory_id}/..., compass/... (read follows the row's visibility)
--   letters       : {letter_id}/...  (read only when the letter is draft or due)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('public-media', 'public-media', true),
  ('private-media', 'private-media', false),
  ('letters', 'letters', false)
on conflict (id) do nothing;

create policy "public-media: owner writes" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-media' and public.is_owner());
create policy "public-media: owner updates" on storage.objects for update to authenticated
  using (bucket_id = 'public-media' and public.is_owner());
create policy "public-media: owner deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'public-media' and public.is_owner());

create policy "private-media: read" on storage.objects for select using (
  bucket_id = 'private-media' and (
    public.is_owner()
    or ((storage.foldername(name))[1] = 'memories' and exists (
          select 1 from public.memories m where m.id::text = (storage.foldername(name))[2]))));
create policy "private-media: owner writes" on storage.objects for insert to authenticated
  with check (bucket_id = 'private-media' and public.is_owner());
create policy "private-media: owner updates" on storage.objects for update to authenticated
  using (bucket_id = 'private-media' and public.is_owner());
create policy "private-media: owner deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'private-media' and public.is_owner());

create policy "letters: read when draft or due" on storage.objects for select to authenticated using (
  bucket_id = 'letters' and public.is_owner() and exists (
    select 1 from public.letters l
     where l.id::text = (storage.foldername(name))[1] and (l.status = 'draft' or l.open_at <= now())));
create policy "letters: upload to drafts" on storage.objects for insert to authenticated with check (
  bucket_id = 'letters' and public.is_owner() and exists (
    select 1 from public.letters l where l.id::text = (storage.foldername(name))[1] and l.status = 'draft'));
-- Deleting never reveals content, so the owner may always remove files (e.g. when discarding a letter).
create policy "letters: owner deletes files" on storage.objects for delete to authenticated using (
  bucket_id = 'letters' and public.is_owner());
