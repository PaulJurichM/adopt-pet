-- New Supabase projects don't grant table access to API roles by default.
-- Row level security policies (see init migration) still decide which rows each role sees.

grant usage on schema public to anon, authenticated, service_role;

-- Public site (anon key)
grant select on public.animals, public.animal_photos, public.settings to anon;
grant select on public.public_curators to anon, authenticated;

-- Signed-in volunteers and coordinators
grant select, insert, update, delete on public.animals, public.animal_photos to authenticated;
grant select, update on public.profiles, public.settings to authenticated;
grant select on public.adoption_requests to authenticated;

-- Edge functions (service role bypasses RLS)
grant all on all tables in schema public to service_role;

-- Helper functions used inside RLS policies and triggers
grant execute on function public.is_coordinator(uuid), public.is_approved(uuid), public.needs_moderation(uuid)
  to anon, authenticated, service_role;
