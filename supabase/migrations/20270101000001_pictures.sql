-- People's own pictures.
--
-- A LeetCode picture's address has the LeetCode name in it, so since
-- 20261231000003 it is taken off the profile while that name is hidden, and
-- whoever had one was left with no picture at all. The sync no longer saves
-- them. The picture from Google or GitHub comes back, and people can upload one.

-- The files. Only the server writes: there is no policy for anyone else. Whoever
-- has an address can open the file, and each has a random name.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 65536, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- The same hosts as AVATAR_HOSTS in lib/security/urls.ts, and our own files.
alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles add constraint profiles_avatar_url_check check (
  avatar_url is null
  or (
    char_length(avatar_url) <= 2048
    and (
      avatar_url ~ '^https://(assets\.leetcode\.com|leetcode\.com|lh3\.googleusercontent\.com|avatars\.githubusercontent\.com|gitlab\.com|secure\.gravatar\.com|media\.licdn\.com|pbs\.twimg\.com)(/|$)'
      or avatar_url ~ '^(https://[a-z0-9]+\.supabase\.co|http://(localhost|127\.0\.0\.1):[0-9]+)/storage/v1/object/public/avatars/[0-9a-f-]{36}\.jpg$'
    )
  )
);

-- Nobody could take their picture off before today, so a missing one was lost.
update public.profiles p
   set avatar_url = u.picture
  from (
    select id, coalesce(raw_user_meta_data->>'avatar_url', raw_user_meta_data->>'picture') as picture
      from auth.users
  ) u
 where u.id = p.id
   and (p.avatar_url is null or p.avatar_url like 'https://assets.leetcode.com/%default_avatar%')
   and u.picture ~ '^https://(lh3\.googleusercontent\.com|avatars\.githubusercontent\.com)/'
   and char_length(u.picture) <= 2048;
