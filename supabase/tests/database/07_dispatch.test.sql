begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by, manage_token)
values ('María', 'Pérez', private.treatment_id('dermaplaning'), '2026-12-08 09:00-03', '2026-12-08 10:00-03', 15, 'admin', 'tok-martes');

select is(
  jsonb_array_length(public.dispatch_claim('2026-12-08 06:59-03') -> 'items'),
  0, 'a las 06:59 todavía no toca el recordatorio'
);

create temp table claim_reminder as select public.dispatch_claim('2026-12-08 07:00-03') as j;
select is((select jsonb_array_length(j -> 'items') from claim_reminder), 1, 'a las 07:00 toca el recordatorio');
select is((select j -> 'items' -> 0 ->> 'kind' from claim_reminder), 'reminder', 'es un recordatorio');
select is((select j -> 'items' -> 0 ->> 'treatment_name' from claim_reminder), 'Dermaplaning', 'incluye el tratamiento');

select is(
  jsonb_array_length(public.dispatch_claim('2026-12-08 07:01-03') -> 'items'),
  0, 'no se manda dos veces'
);

update public.appointments
set starts_at = '2026-12-08 10:15-03', ends_at = '2026-12-08 11:15-03'
where manage_token = 'tok-martes';
select is(
  jsonb_array_length(public.dispatch_claim('2026-12-08 08:15-03') -> 'items'),
  1, 'un turno movido vuelve a tener recordatorio'
);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by, status)
values ('Ana', 'Gómez', private.treatment_id('dermaplaning'), '2026-12-09 09:00-03', '2026-12-09 10:00-03', 15, 'admin', 'cancelled');
select is(
  jsonb_array_length(public.dispatch_claim('2026-12-09 07:30-03') -> 'items'),
  0, 'un turno cancelado no tiene recordatorio'
);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by)
values ('Laura', 'Díaz', private.treatment_id('dermaplaning'), '2026-12-10 09:00-03', '2026-12-10 10:00-03', 15, 'admin');
select is(
  jsonb_array_length(public.dispatch_claim('2026-12-10 09:30-03') -> 'items'),
  0, 'un turno que ya empezó no tiene recordatorio'
);

insert into public.appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by)
values ('Sofía', 'Ruiz', private.treatment_id('dermaplaning'), '2026-12-10 13:15-03', '2026-12-10 14:15-03', 15, 'client');

create temp table claim_outbox as select public.dispatch_claim('2026-12-07 10:00-03') as j;
select is((select jsonb_array_length(j -> 'items') from claim_outbox), 1, 'toma el aviso de nueva reserva');
select is((select j -> 'items' -> 0 ->> 'kind' from claim_outbox), 'new_booking', 'es una nueva reserva');
select is(
  jsonb_array_length(public.dispatch_claim('2026-12-07 10:01-03') -> 'items'),
  0, 'el aviso no se manda dos veces'
);

set local role authenticated;
select throws_ok(
  $$select public.dispatch_claim(now())$$,
  '42501', null, 'solo el servidor puede tomar envíos'
);

select * from finish();
rollback;