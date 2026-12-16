-- When the user last opened "Заявки": requests after it count as new (tab badge).
alter table public.profiles
  add column if not exists requests_seen_at timestamptz not null default now();
