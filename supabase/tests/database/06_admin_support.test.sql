begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by, manage_token)
values ('María', 'Pérez', private.treatment_id('dermaplaning'), '2026-12-08 09:00-03', '2026-12-08 10:00-03', 15, 'client', 'tok-cliente');

select is(
  (select count(*) from public.notification_outbox where kind = 'new_booking'),
  1::bigint, 'reserva de clienta genera aviso'
);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by, manage_token, reminder_sent_at)
values ('Ana', 'Gómez', private.treatment_id('dermaplaning'), '2026-12-09 09:00-03', '2026-12-09 10:00-03', 15, 'admin', 'tok-admin', '2026-12-09 07:00-03');

select is(
  (select count(*) from public.notification_outbox where kind = 'new_booking'),
  1::bigint, 'turno cargado por Andrea no genera aviso'
);

update public.appointments set status = 'cancelled', cancelled_by = 'client' where manage_token = 'tok-cliente';
select is(
  (select count(*) from public.notification_outbox where kind = 'client_cancel'),
  1::bigint, 'cancelación de clienta genera aviso'
);

update public.appointments set starts_at = '2026-12-09 10:15-03', ends_at = '2026-12-09 11:15-03' where manage_token = 'tok-admin';
select is(
  (select reminder_sent_at from public.appointments where manage_token = 'tok-admin'),
  null::timestamptz, 'mover un turno reinicia el recordatorio'
);

update public.appointments set status = 'cancelled', cancelled_by = 'admin' where manage_token = 'tok-admin';
select is(
  (select count(*) from public.notification_outbox where kind = 'client_cancel'),
  1::bigint, 'cancelación de Andrea no genera aviso'
);

select is(public.is_within_business_hours('2026-12-08 09:00-03', '2026-12-08 10:00-03'), true, 'martes 9 a 10 dentro del horario');
select is(public.is_within_business_hours('2026-12-08 15:00-03', '2026-12-08 16:00-03'), false, 'pasa el cierre');
select is(public.is_within_business_hours('2026-12-08 12:00-03', '2026-12-08 13:00-03'), false, 'pisa la pausa');
select is(public.is_within_business_hours('2026-12-11 09:00-03', '2026-12-11 10:00-03'), false, 'viernes cerrado');

set local role anon;
select is(
  has_function_privilege('anon', 'public.is_within_business_hours(timestamptz, timestamptz)', 'execute'),
  false, 'las clientas no usan funciones del panel'
);
select is(public.ping(), 9, 'ping responde para el keep-alive');

select * from finish();
rollback;