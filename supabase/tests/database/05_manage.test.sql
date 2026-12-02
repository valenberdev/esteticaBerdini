begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by, manage_token)
values ('María', 'Pérez', private.treatment_id('dermaplaning'), '2026-12-08 09:00-03', '2026-12-08 10:00-03', 15, 'client', 'tok-martes');

select is((select count(*) from public.get_booking('no-existe')), 0::bigint, 'token inexistente no devuelve nada');
select throws_ok(
  $$select private.cancel_booking('no-existe', '2026-12-07 08:00-03')$$,
  'P0001', 'NOT_FOUND', 'cancelar con token inexistente'
);
select throws_ok(
  $$select private.cancel_booking('tok-martes', '2026-12-07 10:00-03')$$,
  'P0001', 'CANCEL_TOO_LATE', 'faltan 23 h'
);
select lives_ok(
  $$select private.cancel_booking('tok-martes', '2026-12-07 08:00-03')$$,
  'faltan 25 h: cancela'
);
select is((select status from public.appointments where manage_token = 'tok-martes'), 'cancelled', 'queda cancelado');
select is((select cancelled_by from public.appointments where manage_token = 'tok-martes'), 'client', 'cancelado por la clienta');
select throws_ok(
  $$select private.cancel_booking('tok-martes', '2026-12-07 08:00-03')$$,
  'P0001', 'ALREADY_CANCELLED', 'no se cancela dos veces'
);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by, manage_token)
values
  ('Ana', 'Gómez', private.treatment_id('dermaplaning'), now() + interval '23 hours', now() + interval '24 hours', 15, 'client', 'tok-23'),
  ('Ana', 'Gómez', private.treatment_id('dermaplaning'), now() + interval '30 hours', now() + interval '31 hours', 15, 'client', 'tok-30');

select is((select can_cancel from public.get_booking('tok-23')), false, 'con menos de 24 h no se puede cancelar');
select is((select can_cancel from public.get_booking('tok-30')), true, 'con más de 24 h se puede cancelar');

set local role anon;
select is((select treatment_name from public.get_booking('tok-30')), 'Dermaplaning', 'las clientas ven su turno');
select throws_ok(
  $$select private.cancel_booking('tok-30', now())$$,
  '42501', null, 'las clientas no pueden falsear la hora al cancelar'
);

select * from finish();
rollback;