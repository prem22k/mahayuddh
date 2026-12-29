-- People practise for more than one thing, so profiles.objective can hold
-- several goals: comma-separated, always in this order, each at most once.
-- Every value saved before this is still valid.
alter table public.profiles drop constraint if exists profiles_objective_check;
alter table public.profiles add constraint profiles_objective_check
  check (objective is null or objective ~ '^(internship(,fulltime)?(,consistency)?|fulltime(,consistency)?|consistency)$');
