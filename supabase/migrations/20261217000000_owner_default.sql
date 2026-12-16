-- Fix: a coordinator creating a card got owner_id = null.
create or replace function public.animals_before_write()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  coord boolean := auth.uid() is not null and public.is_coordinator();
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    if auth.uid() is not null and (not coord or new.owner_id is null) then
      new.owner_id := auth.uid();   -- a coordinator may set another owner, otherwise it's the author
    end if;
  else
    if not coord and auth.uid() is not null then
      new.owner_id := old.owner_id;            -- volunteers can't hand cards over
      new.moderation_note := old.moderation_note;
      new.published_at := old.published_at;
    end if;
  end if;

  -- Volunteer asks to publish
  if not coord and auth.uid() is not null then
    if new.moderation = 'published'
       and (tg_op = 'INSERT' or old.moderation is distinct from 'published') then
      if public.needs_moderation(auth.uid()) then
        new.moderation := 'pending';
      end if;
    end if;
    -- volunteers can only move between draft / pending / published
    if new.moderation = 'rejected' and (tg_op = 'INSERT' or old.moderation <> 'rejected') then
      new.moderation := 'draft';
    end if;
  end if;

  if new.moderation = 'published' and new.published_at is null then
    new.published_at := now();
  end if;

  if new.status = 'adopted' and new.adopted_at is null then
    new.adopted_at := current_date;
  elsif new.status <> 'adopted' then
    new.adopted_at := null;
  end if;

  return new;
end $$;
