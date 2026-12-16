-- The curator can bring the animal to another city in Georgia.
alter table public.animals
  add column if not exists can_deliver boolean not null default false;
