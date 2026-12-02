create or replace function clear_responses(p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from responses
  where activity_id in (
    select a.id from activities a
    join presentations p on p.id = a.presentation_id
    where p.code = p_code
  );
end;
$$;

grant execute on function clear_responses(text) to anon, authenticated;
