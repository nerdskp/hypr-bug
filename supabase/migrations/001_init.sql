-- HyprBug initial schema.
-- Run with the Supabase CLI or from the SQL editor against a fresh project.

create extension if not exists "pgcrypto";

create type public.issue_status as enum (
  'triage',
  'open',
  'in_progress',
  'blocked',
  'resolved',
  'closed'
);

create type public.issue_severity as enum (
  'P1',
  'P2',
  'P3'
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now(),

  constraint projects_name_not_blank check (length(btrim(name)) > 0),
  constraint projects_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  avatar_url text,
  initials text not null,
  created_at timestamptz not null default now(),

  constraint users_name_not_blank check (length(btrim(name)) > 0),
  constraint users_initials_not_blank check (length(btrim(initials)) between 1 and 4)
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  issue_key text not null unique,
  project_id uuid not null references public.projects(id) on delete cascade,
  reporter_id uuid not null references public.users(id) on delete restrict,
  title text not null,
  status public.issue_status not null default 'triage',
  severity public.issue_severity not null default 'P3',
  description text,
  repro_steps text,
  stack_trace text,
  suggested_patch_diff text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint issues_title_not_blank check (length(btrim(title)) > 0),
  constraint issues_issue_key_format check (issue_key ~ '^[A-Z]+-[0-9]+$')
);

create index issues_project_created_at_idx
  on public.issues (project_id, created_at desc);

create index issues_status_severity_created_at_idx
  on public.issues (status, severity, created_at desc);

create index issues_reporter_created_at_idx
  on public.issues (reporter_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger issues_set_updated_at
  before update on public.issues
  for each row
  execute function public.set_updated_at();

alter table public.projects enable row level security;
alter table public.users enable row level security;
alter table public.issues enable row level security;

-- Hackathon-friendly default: every authenticated developer can work across
-- projects. Tighten these policies later with a memberships table if teams need
-- project-level isolation.
create policy "Authenticated developers can read projects"
  on public.projects
  for select
  to authenticated
  using (true);

create policy "Authenticated developers can create projects"
  on public.projects
  for insert
  to authenticated
  with check (true);

create policy "Authenticated developers can update projects"
  on public.projects
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated developers can read user profiles"
  on public.users
  for select
  to authenticated
  using (true);

create policy "Developers can create their own profile"
  on public.users
  for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Developers can update their own profile"
  on public.users
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Authenticated developers can read issues"
  on public.issues
  for select
  to authenticated
  using (true);

create policy "Authenticated developers can create issues"
  on public.issues
  for insert
  to authenticated
  with check (auth.uid() = reporter_id);

create policy "Authenticated developers can update issues"
  on public.issues
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated developers can delete issues"
  on public.issues
  for delete
  to authenticated
  using (true);

-- Trigger to create a user profile when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, name, initials)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Unknown User'),
    coalesce(new.raw_user_meta_data->>'initials', 'UU')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
