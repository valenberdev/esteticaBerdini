create function private.appointments_outbox()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.created_by = 'client' then
    insert into public.notification_outbox (kind, appointment_id) values ('new_booking', new.id);
  elsif tg_op = 'UPDATE'
    and new.status = 'cancelled'
    and old.status <> 'cancelled'
    and new.cancelled_by = 'client' then
    insert into public.notification_outbox (kind, appointment_id) values ('client_cancel', new.id);
  end if;
  return null;
end;
$$;

create trigger appointments_outbox
after insert or update on public.appointments
for each row execute function private.appointments_outbox();

create function public.is_within_business_hours(p_starts timestamptz, p_ends timestamptz)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.weekly_hours wh
    where wh.weekday = extract(isodow from (p_starts at time zone 'America/Argentina/Buenos_Aires'))
      and (p_starts at time zone 'America/Argentina/Buenos_Aires')
        >= (p_starts at time zone 'America/Argentina/Buenos_Aires')::date + wh.start_time
      and (p_ends at time zone 'America/Argentina/Buenos_Aires')
        <= (p_starts at time zone 'America/Argentina/Buenos_Aires')::date + wh.end_time
  )
  and not exists (
    select 1 from public.blocks b
    where tstzrange(b.starts_at, b.ends_at) && tstzrange(p_starts, p_ends)
  )
$$;

create function public.ping()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.treatments
$$;

grant execute on function public.is_within_business_hours(timestamptz, timestamptz) to authenticated;
grant execute on function public.ping() to anon, authenticated;