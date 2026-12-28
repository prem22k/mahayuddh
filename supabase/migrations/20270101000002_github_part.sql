-- GitHub on the profile: contributions, streak, languages and pinned projects.
-- It says who someone is on GitHub, so others see it only after its owner turns it on.
alter table public.profiles drop constraint profiles_hidden_parts_known;
alter table public.profiles add constraint profiles_hidden_parts_known
  check (hidden_parts <@ array['activity', 'solved', 'patterns', 'ratings', 'sites', 'github']);
alter table public.profiles alter column hidden_parts set default array['sites', 'github'];
update public.profiles set hidden_parts = hidden_parts || 'github'::text where not ('github' = any(hidden_parts));
