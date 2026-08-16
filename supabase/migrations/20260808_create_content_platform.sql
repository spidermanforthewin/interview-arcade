-- Versioned, read-only question delivery. Editorial writes must happen through
-- a protected server/CI credential, never from the mobile client.

create table if not exists public.content_releases (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('stable', 'beta')),
  version text not null,
  minimum_app_version text not null default '1.0.0',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (channel, version)
);

create table if not exists public.content_packs (
  id text primary key,
  release_id uuid not null references public.content_releases(id) on delete cascade,
  module_id text not null,
  language text,
  version text not null,
  object_path text not null,
  sha256 text not null,
  question_count integer not null check (question_count >= 0),
  size_bytes integer not null check (size_bytes >= 0),
  created_at timestamptz not null default now(),
  unique (release_id, id)
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  canonical_slug text not null unique,
  created_at timestamptz not null default now(),
  retired_at timestamptz
);

create table if not exists public.question_revisions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  revision integer not null check (revision > 0),
  status text not null check (status in ('draft', 'editorial_review', 'technical_review', 'published', 'retired')),
  payload jsonb not null,
  content_hash text not null,
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (question_id, revision)
);

create table if not exists public.pack_items (
  pack_id text not null references public.content_packs(id) on delete cascade,
  question_revision_id uuid not null references public.question_revisions(id) on delete restrict,
  ordinal integer not null check (ordinal >= 0),
  primary key (pack_id, question_revision_id),
  unique (pack_id, ordinal)
);

-- Question-level learning state avoids conflict-prone whole-profile JSON sync.
create table if not exists public.user_question_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_slug text not null,
  attempts integer not null default 0 check (attempts >= 0),
  correct integer not null default 0 check (correct >= 0 and correct <= attempts),
  last_answered_at timestamptz,
  next_review_at timestamptz,
  mastery numeric(4,3) not null default 0 check (mastery >= 0 and mastery <= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, question_slug)
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  mode text not null check (mode in ('practice', 'review', 'timed_mock')),
  module_id text,
  language text
);

create table if not exists public.study_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.study_sessions(id) on delete cascade,
  question_slug text not null,
  question_revision integer not null check (question_revision > 0),
  selected_option_id text not null,
  correct boolean not null,
  duration_ms integer check (duration_ms >= 0),
  answered_at timestamptz not null default now(),
  unique (session_id, question_slug)
);

-- Pack payloads are immutable release artifacts. The bucket is public-read so
-- guests can study; only the protected editorial process may upload objects.
insert into storage.buckets (id, name, public)
values ('content-packs', 'content-packs', true)
on conflict (id) do update set public = true;

alter table public.content_releases enable row level security;
alter table public.content_packs enable row level security;
alter table public.questions enable row level security;
alter table public.question_revisions enable row level security;
alter table public.pack_items enable row level security;
alter table public.user_question_state enable row level security;
alter table public.study_sessions enable row level security;
alter table public.study_answers enable row level security;

create policy "published releases are readable" on public.content_releases for select using (published_at is not null);
create policy "published pack manifests are readable" on public.content_packs for select using (
  exists (select 1 from public.content_releases r where r.id = release_id and r.published_at is not null)
);
create policy "users read their question state" on public.user_question_state for select using (auth.uid() = user_id);
create policy "users insert their question state" on public.user_question_state for insert with check (auth.uid() = user_id);
create policy "users update their question state" on public.user_question_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users read their sessions" on public.study_sessions for select using (auth.uid() = user_id);
create policy "users create their sessions" on public.study_sessions for insert with check (auth.uid() = user_id);
create policy "users update their sessions" on public.study_sessions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users read their answers" on public.study_answers for select using (
  exists (select 1 from public.study_sessions s where s.id = session_id and s.user_id = auth.uid())
);
create policy "users create their answers" on public.study_answers for insert with check (
  exists (select 1 from public.study_sessions s where s.id = session_id and s.user_id = auth.uid())
);
create policy "published pack objects are readable" on storage.objects for select using (bucket_id = 'content-packs');

create index if not exists user_question_state_due_review_idx on public.user_question_state (user_id, next_review_at);
create index if not exists study_sessions_user_completed_idx on public.study_sessions (user_id, completed_at desc);
create index if not exists question_revisions_status_idx on public.question_revisions (status, published_at desc);
