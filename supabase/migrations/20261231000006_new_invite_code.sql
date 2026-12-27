-- One private squad's invite link was sent to people it wasn't meant for. A new
-- code closes the old link. Its members stay, and running this again does nothing.
update public.squads
set invite_code = (
  -- The same letters as lib/security/inviteCode.ts: no I, O, 0 or 1.
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(extensions.gen_random_bytes(1), 0) % 31, 1), '')
  from generate_series(1, 8)
)
where invite_code = '7X79RR7S';
