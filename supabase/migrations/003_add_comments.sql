-- Add comments table for issue activity feed

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index comments_issue_id_idx on public.comments (issue_id);

alter table public.comments enable row level security;

create policy "Authenticated users can read comments"
  on public.comments for select to authenticated using (true);

create policy "Authenticated users can insert comments"
  on public.comments for insert to authenticated with check (true);

create policy "Authors can delete own comments"
  on public.comments for delete to authenticated using (author_id = auth.uid());
