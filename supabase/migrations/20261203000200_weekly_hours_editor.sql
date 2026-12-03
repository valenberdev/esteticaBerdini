create function public.replace_weekly_hours(p_hours jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  delete from public.weekly_hours where true;

  insert into public.weekly_hours (weekday, start_time, end_time)
  select h.weekday, h.start_time, h.end_time
  from jsonb_to_recordset(p_hours) as h (weekday smallint, start_time time, end_time time);

  if exists (
    select 1
    from public.weekly_hours a
    join public.weekly_hours b
      on a.weekday = b.weekday
     and a.id < b.id
     and a.start_time < b.end_time
     and b.start_time < a.end_time
  ) then
    raise exception 'INVALID_INPUT';
  end if;
end;
$$;

grant execute on function public.replace_weekly_hours(jsonb) to authenticated;