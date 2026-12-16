-- Telegram notices to coordinators: remember what was already announced,
-- so repeated saves don't spam, and a new review / request is announced again.
alter table public.animals
  add column if not exists review_notified_at timestamptz,
  add column if not exists deletion_notified_at timestamptz;

create or replace function public.animals_notify_marks()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and auth.uid() is not null then
    -- only the server (service role) sets these marks
    new.review_notified_at := old.review_notified_at;
    new.deletion_notified_at := old.deletion_notified_at;
  elsif tg_op = 'INSERT' and auth.uid() is not null then
    new.review_notified_at := null;
    new.deletion_notified_at := null;
  end if;
  if new.moderation is distinct from 'pending' then
    new.review_notified_at := null;
  end if;
  if new.deletion_requested_at is null then
    new.deletion_notified_at := null;
  end if;
  return new;
end $$;

drop trigger if exists animals_notify_marks on public.animals;
create trigger animals_notify_marks
  before insert or update on public.animals
  for each row execute function public.animals_notify_marks();
