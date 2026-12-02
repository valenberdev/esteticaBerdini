create function private.appointment_duration(p_treatment_id smallint, p_includes_laminado boolean)
returns integer
language sql
stable
set search_path = ''
as $$
  select case when p_includes_laminado then s.combo_duration_min else t.duration_min end
  from public.treatments t
  cross join public.settings s
  where t.id = p_treatment_id
$$;

create function private.available_slots(
  p_from date,
  p_to date,
  p_treatment_id smallint,
  p_includes_laminado boolean,
  p_now timestamptz
)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql
stable
set search_path = ''
as $$
  with cfg as (
    select
      s.slot_step_min,
      s.buffer_min,
      s.min_days_ahead,
      s.booking_horizon_days,
      private.appointment_duration(t.id, p_includes_laminado) as duration,
      (p_now at time zone 'America/Argentina/Buenos_Aires')::date as today
    from public.settings s
    join public.treatments t on t.id = p_treatment_id and t.active
  ),
  days as (
    select d::date as day
    from cfg
    cross join generate_series(
      greatest(p_from, cfg.today + cfg.min_days_ahead),
      least(p_to, cfg.today + cfg.booking_horizon_days),
      interval '1 day'
    ) as d
  ),
  candidates as (
    select
      ((days.day + wh.start_time) + make_interval(mins => n * cfg.slot_step_min))
        at time zone 'America/Argentina/Buenos_Aires' as slot_start,
      ((days.day + wh.start_time) + make_interval(mins => n * cfg.slot_step_min + cfg.duration))
        at time zone 'America/Argentina/Buenos_Aires' as slot_end
    from days
    cross join cfg
    join public.weekly_hours wh on wh.weekday = extract(isodow from days.day)
    cross join lateral generate_series(
      0,
      floor((extract(epoch from (wh.end_time - wh.start_time)) / 60 - cfg.duration) / cfg.slot_step_min)::integer
    ) as n
  )
  select c.slot_start, c.slot_end
  from candidates c
  cross join cfg
  where not exists (
    select 1 from public.blocks b
    where tstzrange(b.starts_at, b.ends_at) && tstzrange(c.slot_start, c.slot_end)
  )
  and not exists (
    select 1 from public.appointments a
    where a.status = 'confirmed'
      and tstzrange(a.starts_at, a.blocked_until)
        && tstzrange(c.slot_start, c.slot_end + make_interval(mins => cfg.buffer_min))
  )
  order by c.slot_start
$$;

create function public.available_slots(
  p_from date,
  p_to date,
  p_treatment_id smallint,
  p_includes_laminado boolean
)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select * from private.available_slots(p_from, p_to, p_treatment_id, p_includes_laminado, now())
$$;

grant execute on function public.available_slots(date, date, smallint, boolean) to anon, authenticated;