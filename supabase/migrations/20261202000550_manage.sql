create function public.get_booking(p_token text)
returns table (
  first_name text,
  treatment_name text,
  includes_laminado boolean,
  starts_at timestamptz,
  ends_at timestamptz,
  status text,
  can_cancel boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.first_name,
    t.name,
    a.includes_laminado,
    a.starts_at,
    a.ends_at,
    a.status,
    a.status = 'confirmed' and a.starts_at - now() >= make_interval(hours => s.cancel_limit_hours)
  from public.appointments a
  join public.treatments t on t.id = a.treatment_id
  cross join public.settings s
  where a.manage_token = p_token
$$;

create function private.cancel_booking(p_token text, p_now timestamptz)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_appointment public.appointments;
  v_limit_hours integer;
begin
  select * into v_appointment
  from public.appointments a
  where a.manage_token = p_token
  for update;

  if not found then
    raise exception 'NOT_FOUND';
  end if;

  if v_appointment.status = 'cancelled' then
    raise exception 'ALREADY_CANCELLED';
  end if;

  select s.cancel_limit_hours into v_limit_hours from public.settings s;

  if v_appointment.starts_at - p_now < make_interval(hours => v_limit_hours) then
    raise exception 'CANCEL_TOO_LATE';
  end if;

  update public.appointments
  set status = 'cancelled', cancelled_by = 'client'
  where id = v_appointment.id;
end;
$$;

create function public.cancel_booking(p_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.cancel_booking(p_token, now());
end;
$$;

grant execute on function public.get_booking(text) to anon, authenticated;
grant execute on function public.cancel_booking(text) to anon, authenticated;