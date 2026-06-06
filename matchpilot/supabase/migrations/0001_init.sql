-- ===========================================================================
-- MatchPilot AI — initial schema
--
-- Security model: every user-owned table enables Row Level Security and only
-- exposes rows where auth.uid() = user_id. Sensitive conversation text is
-- ephemeral by default (is_saved = false) so "don't save" actually means the
-- row can be purged, not merely never-flagged.
-- ===========================================================================

-- updated_at helper -------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- profiles (the user's OWN dating profile they are improving) --------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dating_goal text,
  current_bio text,
  improved_bio text,
  profile_score int,
  feedback jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- photos (the user's OWN photos, uploaded by them for private review) ------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  ai_score int,
  ai_feedback jsonb,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- matches (manually entered by the user) ----------------------------------
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  age int check (age is null or (age >= 18 and age <= 120)),
  app_name text,
  stage text not null default 'new_match'
    check (stage in ('new_match','active_chat','date_suggested','date_planned','ghosted','archived')),
  notes text,
  last_message_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists matches_user_idx on public.matches(user_id);

-- conversations (ephemeral by default) ------------------------------------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  match_id uuid references public.matches(id) on delete cascade,
  sender text not null check (sender in ('user','match')),
  message_text text not null,
  is_saved boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz default now()
);
create index if not exists conversations_match_idx on public.conversations(match_id);

-- ai_suggestions (only persisted when the user clicks Save) ----------------
create table if not exists public.ai_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  match_id uuid references public.matches(id) on delete set null,
  suggestion_type text not null,
  input_text text not null,
  output_text text not null,
  tone text,
  is_saved boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz default now()
);
create index if not exists ai_suggestions_match_idx on public.ai_suggestions(match_id);

-- ai_usage (metering — one row per generation) ----------------------------
create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feature_name text not null,
  tokens_used int,
  request_count int not null default 1,
  created_at timestamptz default now()
);
create index if not exists ai_usage_user_created_idx on public.ai_usage(user_id, created_at);

-- user_preferences (onboarding answers, personalize AI) -------------------
create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  dating_goal text,
  default_tone text,
  preferred_apps text[],
  communication_style text,
  age_range_preference int4range,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- subscriptions (billing shell) -------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan text not null default 'free',
  status text not null default 'inactive',
  current_period_end timestamptz,
  created_at timestamptz default now()
);

-- updated_at triggers ------------------------------------------------------
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_matches_updated_at on public.matches;
create trigger set_matches_updated_at before update on public.matches
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_preferences_updated_at on public.user_preferences;
create trigger set_user_preferences_updated_at before update on public.user_preferences
  for each row execute function public.set_updated_at();

-- ===========================================================================
-- Row Level Security
-- ===========================================================================
alter table public.profiles          enable row level security;
alter table public.photos            enable row level security;
alter table public.matches           enable row level security;
alter table public.conversations     enable row level security;
alter table public.ai_suggestions    enable row level security;
alter table public.ai_usage          enable row level security;
alter table public.user_preferences  enable row level security;
alter table public.subscriptions     enable row level security;

create policy "own profiles" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own photos" on public.photos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own matches" on public.matches
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own conversations" on public.conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own ai_suggestions" on public.ai_suggestions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Users may read and insert their own usage rows (counting + logging);
-- they cannot update or delete usage history.
create policy "read own ai_usage" on public.ai_usage
  for select using (auth.uid() = user_id);
create policy "insert own ai_usage" on public.ai_usage
  for insert with check (auth.uid() = user_id);

create policy "own user_preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Subscriptions are read-only to the user; only server-side (service role)
-- writes them, which bypasses RLS.
create policy "read own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);

-- ===========================================================================
-- Private storage bucket for the user's OWN photos.
-- Objects must be stored under a path that begins with the user's id, e.g.
--   photos/<user_id>/<filename>
-- ===========================================================================
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

create policy "own photo objects read" on storage.objects
  for select using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own photo objects insert" on storage.objects
  for insert with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own photo objects delete" on storage.objects
  for delete using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
