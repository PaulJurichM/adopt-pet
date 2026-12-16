-- "Report a problem" from the site and the admin.
-- Reports are only stored here and reviewed in the admin ("Проблемы" tab).
create table if not exists public.bug_reports (
  id          uuid primary key default gen_random_uuid(),
  message     text not null check (char_length(message) between 1 and 3000),
  contact     text check (contact is null or char_length(contact) <= 200),
  page        text,
  device      text,
  user_agent  text,
  lang        public.lang not null default 'ru',
  user_id     uuid references public.profiles(id) on delete set null,
  ip_hash     text,
  resolved_at timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists bug_reports_created_idx on public.bug_reports(created_at desc);
create index if not exists bug_reports_ip_idx on public.bug_reports(ip_hash, created_at desc);

alter table public.bug_reports enable row level security;
-- writes come only through the report-bug function (service role)
create policy bug_reports_read on public.bug_reports for select to authenticated
  using (public.is_coordinator());
create policy bug_reports_resolve on public.bug_reports for update to authenticated
  using (public.is_coordinator()) with check (public.is_coordinator());

grant select, update on public.bug_reports to authenticated;
grant all on public.bug_reports to service_role;
