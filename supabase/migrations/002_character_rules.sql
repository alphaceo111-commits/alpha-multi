-- The server decides which items a player may wear. The app shows locks, but only this rule is binding.
-- Keep the numbers in step with AM_CAT in src/character.js (items per part, and the level each needs).
create or replace function public.character_rules() returns trigger
language plpgsql set search_path = '' as $$
declare
  k text; v jsonb; n integer; need integer;
  lvl integer := 1 + new.xp / 100;
  sizes jsonb := '{"skin":5,"hair":8,"hairc":8,"face":5,"top":6,"topc":8,"legs":5,"legsc":8,"shoes":4,"shoec":8,"gear":7,"gearc":8}';
  levels jsonb := '{"hair":[1,1,1,1,2,3,4,1],"face":[1,1,1,2,1],"top":[1,1,2,3,5,8],"legs":[1,1,2,3,5],"shoes":[1,2,3,6],"gear":[1,1,2,4,6,10,7]}';
begin
  for k, v in select * from jsonb_each(new.character) loop
    if not sizes ? k then raise exception 'unknown character part: %', k; end if;
    if jsonb_typeof(v) <> 'number' or (v #>> '{}') !~ '^[0-9]{1,3}$' then raise exception 'bad value for %', k; end if;
    n := (v #>> '{}')::integer;
    if n >= (sizes ->> k)::integer then raise exception 'no such item: % %', k, n; end if;
    if levels ? k then
      need := (levels -> k ->> n)::integer;
      if need > lvl then raise exception 'locked: % % needs level %', k, n, need; end if;
    end if;
  end loop;
  return new;
end $$;

drop trigger if exists character_rules on public.profiles;
create trigger character_rules before insert or update of character on public.profiles
  for each row execute function public.character_rules();
revoke execute on function public.character_rules() from public, anon, authenticated;
