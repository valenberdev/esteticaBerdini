create function private.create_booking(
  p_treatment_id smallint,
  p_includes_laminado boolean,
  p_starts_at timestamptz,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_ip text,
  p_now timestamptz
)
returns table (appointment_id uuid, manage_token text)
language plpgsql
set search_path = ''
as $$
declare
  v_first text := trim(coalesce(p_first_name, ''));
  v_last text := trim(coalesce(p_last_name, ''));
  v_ip text := coalesce(nullif(trim(p_ip), ''), 'unknown');
  v_day date := (p_starts_at at time zone 'America/Argentina/Buenos_Aires')::date;
  v_settings public.settings;
  v_ends timestamptz;
  v_id uuid;
  v_token text;
begin
  select * into v_settings from public.settings;

  if (
    select count(*) from public.booking_attempts ba
    where ba.ip = v_ip and ba.created_at > p_now - interval '1 hour'
  ) >= 10 then
    raise exception 'TOO_MANY_ATTEMPTS';
  end if;

  if v_first = '' or v_last = '' or length(v_first) > 60 or length(v_last) > 60
    or p_phone is null or p_phone !~ '^\+549\d{10}$' then
    raise exception 'INVALID_INPUT';
  end if;

  if p_includes_laminado and exists (
    select 1 from public.treatments t
    where t.id = p_treatment_id and t.slug = 'laminado-cejas'
  ) then
    raise exception 'INVALID_COMBO';
  end if;

  select s.ends_at into v_ends
  from private.available_slots(v_day, v_day, p_treatment_id, p_includes_laminado, p_now) s
  where s.starts_at = p_starts_at;

  if v_ends is null then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  if (
    select count(*) from public.appointments a
    where a.phone_e164 = p_phone and a.status = 'confirmed' and a.starts_at > p_now
  ) >= v_settings.max_active_per_phone then
    raise exception 'PHONE_LIMIT';
  end if;

  begin
    insert into public.appointments as a (
      first_name, last_name, phone_e164, treatment_id, includes_laminado,
      starts_at, ends_at, buffer_min, created_by
    ) values (
      v_first, v_last, p_phone, p_treatment_id, p_includes_laminado,
      p_starts_at, v_ends, v_settings.buffer_min, 'client'
    )
    returning a.id, a.manage_token into v_id, v_token;
  exception when exclusion_violation then
    raise exception 'SLOT_UNAVAILABLE';
  end;

  insert into public.booking_attempts (ip, created_at) values (v_ip, p_now);

  return query select v_id, v_token;
end;
$$;

create function public.create_booking(
  p_treatment_id smallint,
  p_includes_laminado boolean,
  p_starts_at timestamptz,
  p_first_name text,
  p_last_name text,
  p_phone text
)
returns table (appointment_id uuid, manage_token text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ip text := split_part(
    coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''),
    ',', 1
  );
begin
  return query
  select * from private.create_booking(
    p_treatment_id, p_includes_laminado, p_starts_at, p_first_name, p_last_name, p_phone, v_ip, now()
  );
end;
$$;

grant execute on function public.create_booking(smallint, boolean, timestamptz, text, text, text) to anon, authenticated;