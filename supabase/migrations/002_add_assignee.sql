-- Add assignee_id to issues table

alter table public.issues
add column assignee_id uuid references public.users(id) on delete set null;

create index issues_assignee_id_idx on public.issues (assignee_id);
