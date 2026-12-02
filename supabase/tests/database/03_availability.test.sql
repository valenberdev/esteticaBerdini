begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

select is(private.appointment_duration(private.treatment_id('dermaplaning'), false), 60, 'dermaplaning dura 60');
select is(private.appointment_duration(private.treatment_id('extensiones-pestanas'), false), 90, 'pestañas dura 90');
select is(private.appointment_duration(private.treatment_id('dermaplaning'), true), 120, 'combo dura 120');
select is(private.appointment_duration(private.treatment_id('extensiones-pestanas'), true), 120, 'pestañas más laminado dura 120');

select is(
  (select count(*) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  17::bigint, 'martes, 60 min: 17 inicios'
);
select is(
  (select min(starts_at) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  '2026-12-08 09:00-03'::timestamptz, 'primer inicio 09:00'
);
select is(
  (select max(starts_at) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  '2026-12-08 14:30-03'::timestamptz, 'último inicio 14:30'
);
select is(
  (select count(*) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('extensiones-pestanas'), false, '2026-12-07 10:00-03')),
  13::bigint, 'martes, pestañas 90 min: 13 inicios'
);
select is(
  (select count(*) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), true, '2026-12-07 10:00-03')),
  9::bigint, 'martes, combo 120 min: 9 inicios'
);

select is(
  (select count(*) from private.available_slots('2026-12-07', '2026-12-07', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  0::bigint, 'no se reserva para el mismo día'
);
select is(
  (select count(*) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 22:30-03')),
  17::bigint, 'lunes 22:30 en Argentina (martes en UTC) ofrece el martes'
);
select is(
  (select count(*) from private.available_slots('2026-12-11', '2026-12-11', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  0::bigint, 'viernes cerrado'
);
select ok(
  (select count(*) from private.available_slots('2027-02-04', '2027-02-04', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')) > 0,
  'jueves dentro de los 60 días'
);
select is(
  (select count(*) from private.available_slots('2027-02-08', '2027-02-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  0::bigint, 'lunes fuera de los 60 días'
);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by)
values ('A', 'B', private.treatment_id('dermaplaning'), '2026-12-08 10:15-03', '2026-12-08 11:15-03', 15, 'admin');

select results_eq(
  $$select to_char(starts_at at time zone 'America/Argentina/Buenos_Aires', 'HH24:MI')
    from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')
    where starts_at < '2026-12-08 12:30-03'
    order by starts_at$$,
  array['09:00', '11:30'],
  'respeta 15 min antes y después de un turno'
);

update public.appointments set status = 'cancelled' where starts_at = '2026-12-08 10:15-03';
select is(
  (select count(*) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  17::bigint, 'un turno cancelado no ocupa lugar'
);

insert into public.blocks (starts_at, ends_at, reason) values ('2026-12-08 13:00-03', '2026-12-08 15:30-03', 'trámite');
select is(
  (select count(*) from private.available_slots('2026-12-08', '2026-12-08', private.treatment_id('dermaplaning'), false, '2026-12-07 10:00-03')),
  11::bigint, 'un bloqueo saca la tarde'
);

select set_config('test.treatment_id', private.treatment_id('dermaplaning')::text, true);
set local role anon;
select lives_ok(
  $$select * from public.available_slots(current_date, current_date + 7, current_setting('test.treatment_id')::smallint, false)$$,
  'las clientas pueden consultar disponibilidad'
);

select * from finish();
rollback;