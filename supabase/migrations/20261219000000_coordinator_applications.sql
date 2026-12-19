-- Applications from people who want to become coordinators (form at /<lang>/coordinator/).
-- Written only through the coordinator-apply function (service role);
-- coordinators read them and mark them reviewed in the admin ("Кандидаты" tab).
create table if not exists public.coordinator_applications (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 200),
  contact      text not null check (char_length(contact) between 1 and 300),
  answers      jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  lang         public.lang not null default 'ru',
  ip_hash      text,
  reviewed_at  timestamptz,
  reviewed_by  uuid references public.profiles(id) on delete set null,
  note         text check (note is null or char_length(note) <= 3000),
  created_at   timestamptz not null default now()
);
create index if not exists coordinator_applications_created_idx on public.coordinator_applications(created_at desc);
create index if not exists coordinator_applications_ip_idx on public.coordinator_applications(ip_hash, created_at desc);

alter table public.coordinator_applications enable row level security;
create policy coordinator_applications_read on public.coordinator_applications for select to authenticated
  using (public.is_coordinator());
create policy coordinator_applications_review on public.coordinator_applications for update to authenticated
  using (public.is_coordinator()) with check (public.is_coordinator());

-- Coordinators may only change the review fields, never the candidate's answers
grant select on public.coordinator_applications to authenticated;
grant update (reviewed_at, reviewed_by, note) on public.coordinator_applications to authenticated;
grant all on public.coordinator_applications to service_role;
