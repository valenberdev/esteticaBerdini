begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

create function pg_temp.book(
  p_start timestamptz,
  p_phone text default '+5492914000001',
  p_ip text default '10.0.0.1',
  p_slug text default 'dermaplaning',
  p_laminado boolean default false,
  p_first text default 'María'
)
returns table (appointment_id uuid, manage_token text)
language sql
as $$
  select * from private.create_booking(
    private.treatment_id(p_slug), p_laminado, p_start, p_first, 'Pérez', p_phone, p_ip, '2026-12-07 10:00-03'
  )
$$;

select ok(
  length((select manage_token from pg_temp.book('2026-12-08 09:00-03'))) >= 43,
  'reserva y devuelve un token'
);
select is(
  (select created_by from public.appointments where starts_at = '2026-12-08 09:00-03'),
  'client', 'queda marcada como reserva de clienta'
);
select is(
  (select ends_at from public.appointments where starts_at = '2026-12-08 09:00-03'),
  '2026-12-08 10:00-03'::timestamptz, 'calcula el fin con la duración del tratamiento'
);

select is(
  (select count(*) from public.notification_outbox o
   join public.appointments a on a.id = o.appointment_id
   where a.starts_at = '2026-12-08 09:00-03' and o.kind = 'new_booking'),
  1::bigint, 'avisa a Andrea de la nueva reserva'
);

select pg_temp.book('2026-12-09 09:00-03', '+5492914000002', '10.0.0.1', 'dermaplaning', true);
select is(
  (select ends_at from public.appointments where starts_at = '2026-12-09 09:00-03'),
  '2026-12-09 11:00-03'::timestamptz, 'el combo dura 2 h'
);

select throws_ok(
  $$select * from pg_temp.book('2026-12-08 09:30-03', '+5492914000002')$$,
  'P0001', 'SLOT_UNAVAILABLE', 'horario ocupado'
);
select throws_ok(
  $$select * from pg_temp.book('2026-12-10 09:05-03')$$,
  'P0001', 'SLOT_UNAVAILABLE', 'horario fuera de la grilla'
);
select throws_ok(
  $$select * from pg_temp.book('2026-12-07 14:30-03')$$,
  'P0001', 'SLOT_UNAVAILABLE', 'mismo día'
);
select throws_ok(
  $$select * from pg_temp.book('2026-12-10 09:00-03', '+5492914000003', '10.0.0.1', 'laminado-cejas', true)$$,
  'P0001', 'INVALID_COMBO', 'laminado más laminado'
);
select throws_ok(
  $$select * from pg_temp.book('2026-12-10 09:00-03', '2914123456')$$,
  'P0001', 'INVALID_INPUT', 'teléfono sin formato internacional'
);
select throws_ok(
  $$select * from pg_temp.book('2026-12-10 09:00-03', '+5492914000004', '10.0.0.1', 'dermaplaning', false, '   ')$$,
  'P0001', 'INVALID_INPUT', 'nombre vacío'
);

select lives_ok(
  $$select * from pg_temp.book('2026-12-10 09:00-03')$$,
  'segundo turno futuro con el mismo teléfono'
);
select throws_ok(
  $$select * from pg_temp.book('2026-12-10 13:15-03')$$,
  'P0001', 'PHONE_LIMIT', 'tercer turno futuro con el mismo teléfono'
);
update public.appointments set status = 'cancelled' where starts_at = '2026-12-10 09:00-03';
select lives_ok(
  $$select * from pg_temp.book('2026-12-10 13:15-03')$$,
  'si cancela uno, puede reservar otro'
);

insert into public.booking_attempts (ip, created_at)
select '9.9.9.9', '2026-12-07 09:30-03' from generate_series(1, 10);
select throws_ok(
  $$select * from pg_temp.book('2026-12-14 09:00-03', '+5492914000005', '9.9.9.9')$$,
  'P0001', 'TOO_MANY_ATTEMPTS', 'límite de reservas por IP'
);

select set_config('test.treatment_id', private.treatment_id('dermaplaning')::text, true);
set local role anon;
select throws_ok(
  $$select * from public.create_booking(current_setting('test.treatment_id')::smallint, false, now() + interval '2 days', 'Ana', 'Gómez', '123')$$,
  'P0001', 'INVALID_INPUT', 'las clientas pueden llamar a create_booking'
);
select throws_ok(
  $$select * from private.create_booking(1::smallint, false, now(), 'a', 'b', 'c', 'ip', now())$$,
  '42501', null, 'las clientas no pueden falsear la hora'
);

select * from finish();
rollback;