create function public.dispatch_claim(p_now timestamptz default now())
returns jsonb
language sql
volatile
set search_path = ''
as $$
  with reminders as (
    update public.appointments a
    set reminder_sent_at = p_now
    from public.settings s
    where a.status = 'confirmed'
      and a.reminder_sent_at is null
      and a.starts_at > p_now
      and a.starts_at <= p_now + make_interval(hours => s.reminder_hours_before)
    returning 'reminder'::text as kind, a.id as appointment_id
  ),
  outbox as (
    update public.notification_outbox o
    set processed_at = p_now
    where o.processed_at is null
    returning o.kind, o.appointment_id
  ),
  items as (
    select kind, appointment_id from reminders
    union all
    select kind, appointment_id from outbox
  )
  select jsonb_build_object(
    'items',
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'kind', i.kind,
          'appointment_id', a.id,
          'first_name', a.first_name,
          'last_name', a.last_name,
          'treatment_name', t.name,
          'includes_laminado', a.includes_laminado,
          'starts_at', a.starts_at
        )
        order by a.starts_at
      ),
      '[]'::jsonb
    )
  )
  from items i
  join public.appointments a on a.id = i.appointment_id
  join public.treatments t on t.id = a.treatment_id
$$;

grant execute on function public.dispatch_claim(timestamptz) to service_role;