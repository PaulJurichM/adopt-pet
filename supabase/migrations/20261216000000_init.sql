-- adopt-pet: initial schema
-- Roles: volunteer (manages own animals), coordinator (manages everything).
-- Moderation is configurable via public.settings.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.user_role      as enum ('volunteer', 'coordinator');
create type public.user_status    as enum ('pending', 'approved', 'blocked');
create type public.contact_mode   as enum ('open', 'hidden');
create type public.species        as enum ('cat', 'dog');
create type public.sex            as enum ('male', 'female', 'unknown');
create type public.size_class     as enum ('small', 'medium', 'large');
create type public.tri            as enum ('yes', 'no', 'unknown');
create type public.adopt_status   as enum ('looking', 'reserved', 'adopted');
create type public.moderation     as enum ('draft', 'pending', 'published', 'rejected');
create type public.moderation_mode as enum ('none', 'untrusted', 'all');
create type public.lang           as enum ('ru', 'ka', 'en');

-- ---------------------------------------------------------------------------
-- Settings (single row)
-- ---------------------------------------------------------------------------
create table public.settings (
  id                     boolean primary key default true check (id),
  -- none: publish immediately; untrusted: moderate volunteers until they have
  -- `trust_threshold` approved cards (or are marked trusted); all: moderate every new card
  moderation_mode        public.moderation_mode not null default 'untrusted',
  trust_threshold        int not null default 3 check (trust_threshold >= 0),
  -- new volunteers must be approved by a coordinator before they can add cards
  volunteer_approval     boolean not null default true,
  updated_at             timestamptz not null default now()
);
insert into public.settings default values;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  email              text,
  display_name       text not null default '',
  role               public.user_role   not null default 'volunteer',
  status             public.user_status not null default 'pending',
  trusted            boolean not null default false,
  lang               public.lang not null default 'ru',
  contact_mode       public.contact_mode not null default 'hidden',
  telegram_username  text,          -- without @
  whatsapp_phone     text,          -- international format, digits only
  phone              text,
  telegram_chat_id   bigint,        -- set by the bot after /start <link_token>
  link_token         uuid not null default gen_random_uuid(),
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Animals
-- ---------------------------------------------------------------------------
create table public.animals (
  id                 uuid primary key default gen_random_uuid(),
  short_id           text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
  owner_id           uuid not null references public.profiles(id) on delete restrict,
  species            public.species not null,
  name               text not null,                            -- names are not translated
  sex                public.sex not null default 'unknown',
  birth_date         date,                                     -- approximate
  size               public.size_class,
  sterilized         public.tri not null default 'unknown',
  vaccinated         public.tri not null default 'unknown',
  good_with_kids     public.tri not null default 'unknown',
  good_with_cats     public.tri not null default 'unknown',
  good_with_dogs     public.tri not null default 'unknown',
  city               text not null default '',                 -- key from src/cities.ts, e.g. 'tbilisi'
  district           text not null default '',
  status             public.adopt_status not null default 'looking',
  moderation         public.moderation not null default 'draft',
  moderation_note    text,
  source_lang        public.lang not null default 'ru',
  description        jsonb not null default '{}'::jsonb,       -- {ru, ka, en}
  happy_story        jsonb not null default '{}'::jsonb,       -- {ru, ka, en}
  -- which language versions were machine translated, e.g. {"ka": true, "en": true}
  auto_translated    jsonb not null default '{}'::jsonb,
  adopted_at         date,
  published_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index animals_owner_idx on public.animals(owner_id);
create index animals_public_idx on public.animals(moderation, status);

create table public.animal_photos (
  id          uuid primary key default gen_random_uuid(),
  animal_id   uuid not null references public.animals(id) on delete cascade,
  path        text not null,      -- storage path of the large image
  thumb_path  text not null,      -- storage path of the thumbnail
  width       int,
  height      int,
  position    int not null default 0,
  created_at  timestamptz not null default now()
);
create index animal_photos_animal_idx on public.animal_photos(animal_id, position);

-- ---------------------------------------------------------------------------
-- Adoption requests (inserted only by the edge function with service role)
-- ---------------------------------------------------------------------------
create table public.adoption_requests (
  id          uuid primary key default gen_random_uuid(),
  animal_id   uuid not null references public.animals(id) on delete cascade,
  name        text not null,
  contact     text not null,
  message     text,
  answers     jsonb not null default '{}'::jsonb,
  lang        public.lang not null default 'ru',
  ip_hash     text,
  delivered   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index adoption_requests_animal_idx on public.adoption_requests(animal_id, created_at desc);
create index adoption_requests_ip_idx on public.adoption_requests(ip_hash, created_at desc);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_coordinator(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = uid and role = 'coordinator' and status = 'approved');
$$;

create or replace function public.is_approved(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = uid and status = 'approved');
$$;

-- Does a new publication by this user need moderation under the current settings?
create or replace function public.needs_moderation(uid uuid default auth.uid())
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  s settings;
  p profiles;
  approved_count int;
begin
  select * into s from settings limit 1;
  select * into p from profiles where id = uid;
  if p.role = 'coordinator' then return false; end if;
  if s.moderation_mode = 'none' then return false; end if;
  if s.moderation_mode = 'all' then return true; end if;
  -- untrusted
  if p.trusted then return false; end if;
  select count(*) into approved_count from animals where owner_id = uid and published_at is not null;
  return approved_count < s.trust_threshold;
end $$;

-- Coordinator bootstrap: run once in the SQL editor after the first sign in.
create or replace function public.make_coordinator(user_email text)
returns void language sql security definer set search_path = public as $$
  update profiles set role = 'coordinator', status = 'approved', trusted = true
  where lower(email) = lower(user_email);
$$;
revoke execute on function public.make_coordinator(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

-- Create profile on sign up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  need_approval boolean;
begin
  select volunteer_approval into need_approval from settings limit 1;
  insert into profiles (id, email, status)
  values (new.id, new.email, case when coalesce(need_approval, true) then 'pending' else 'approved' end::user_status);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Volunteers can't change their own role/status/trust
create or replace function public.protect_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_coordinator() then
    return new;
  end if;
  new.role := old.role;
  new.status := old.status;
  new.trusted := old.trusted;
  new.email := old.email;
  new.telegram_chat_id := old.telegram_chat_id;
  new.link_token := old.link_token;
  return new;
end $$;

create trigger profiles_protect
  before update on public.profiles
  for each row execute function public.protect_profile();

-- Moderation + bookkeeping on animals
create or replace function public.animals_before_write()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  coord boolean := auth.uid() is not null and public.is_coordinator();
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    if auth.uid() is not null and not coord then
      new.owner_id := auth.uid();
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

create trigger animals_before_write
  before insert or update on public.animals
  for each row execute function public.animals_before_write();

-- ---------------------------------------------------------------------------
-- Public view of curators: contacts only for 'open' mode.
-- Runs with owner rights (bypasses RLS) and exposes a minimal set of columns.
-- ---------------------------------------------------------------------------
create view public.public_curators as
  select
    p.id,
    p.display_name,
    p.contact_mode,
    case when p.contact_mode = 'open' then p.telegram_username end as telegram_username,
    case when p.contact_mode = 'open' then p.whatsapp_phone end   as whatsapp_phone,
    case when p.contact_mode = 'open' then p.phone end            as phone
  from public.profiles p
  where p.status = 'approved'
    and exists (select 1 from public.animals a where a.owner_id = p.id and a.moderation = 'published');

grant select on public.public_curators to anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.settings          enable row level security;
alter table public.profiles          enable row level security;
alter table public.animals           enable row level security;
alter table public.animal_photos     enable row level security;
alter table public.adoption_requests enable row level security;

-- settings
create policy settings_read  on public.settings for select using (true);
create policy settings_write on public.settings for update to authenticated
  using (public.is_coordinator()) with check (public.is_coordinator());

-- profiles
create policy profiles_read_own   on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_coordinator());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_coordinator())
  with check (id = auth.uid() or public.is_coordinator());

-- animals
create policy animals_public_read on public.animals for select
  using (moderation = 'published');
create policy animals_owner_read on public.animals for select to authenticated
  using (owner_id = auth.uid() or public.is_coordinator());
create policy animals_insert on public.animals for insert to authenticated
  with check (public.is_approved() and (owner_id = auth.uid() or public.is_coordinator()));
create policy animals_update on public.animals for update to authenticated
  using ((owner_id = auth.uid() and public.is_approved()) or public.is_coordinator())
  with check ((owner_id = auth.uid() and public.is_approved()) or public.is_coordinator());
create policy animals_delete on public.animals for delete to authenticated
  using ((owner_id = auth.uid() and public.is_approved()) or public.is_coordinator());

-- photos
create policy photos_public_read on public.animal_photos for select
  using (exists (select 1 from public.animals a where a.id = animal_id and a.moderation = 'published'));
create policy photos_owner_all on public.animal_photos for all to authenticated
  using (exists (select 1 from public.animals a where a.id = animal_id
                 and ((a.owner_id = auth.uid() and public.is_approved()) or public.is_coordinator())))
  with check (exists (select 1 from public.animals a where a.id = animal_id
                 and ((a.owner_id = auth.uid() and public.is_approved()) or public.is_coordinator())));

-- adoption requests: read by curator of the animal and coordinators; writes only via service role
create policy requests_read on public.adoption_requests for select to authenticated
  using (public.is_coordinator()
         or exists (select 1 from public.animals a where a.id = animal_id and a.owner_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- Storage: public bucket for photos; users write only under their own folder
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('animal-photos', 'animal-photos', true, 2097152, array['image/webp', 'image/jpeg'])
on conflict (id) do nothing;

create policy "photos read" on storage.objects for select
  using (bucket_id = 'animal-photos');
create policy "photos insert own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'animal-photos'
              and public.is_approved()
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'animal-photos'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_coordinator()));
