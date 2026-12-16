-- Volunteers can't delete cards directly: they ask, a coordinator decides.
alter table public.animals
  add column if not exists deletion_requested_at timestamptz,
  add column if not exists deletion_reason text;

drop policy if exists animals_delete on public.animals;
create policy animals_delete on public.animals for delete to authenticated
  using (public.is_coordinator());

create index if not exists animals_deletion_requested_idx
  on public.animals (deletion_requested_at) where deletion_requested_at is not null;

-- Volunteers may set / withdraw the request, but not fake its time.
create or replace function public.animals_deletion_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_coordinator() then
    if new.deletion_requested_at is not null and old.deletion_requested_at is null then
      new.deletion_requested_at := now();
    elsif new.deletion_requested_at is not null then
      new.deletion_requested_at := old.deletion_requested_at;
    end if;
    if new.deletion_requested_at is null then
      new.deletion_reason := null;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists animals_deletion_guard on public.animals;
create trigger animals_deletion_guard
  before update on public.animals
  for each row execute function public.animals_deletion_guard();
