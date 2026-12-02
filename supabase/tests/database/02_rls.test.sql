begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

set local role anon;
select throws_ok('select * from public.appointments', '42501', null, 'anon no lee turnos');
select throws_ok('select * from public.treatments', '42501', null, 'anon no lee tratamientos');
select throws_ok('select * from public.settings', '42501', null, 'anon no lee configuración');
select throws_ok('select * from public.push_subscriptions', '42501', null, 'anon no lee suscripciones');
select throws_ok($$select private.treatment_id('dermaplaning')$$, '42501', null, 'anon no usa el schema private');

reset role;
set local role authenticated;
select is((select count(*) from public.treatments), 9::bigint, 'admin lee tratamientos');
select throws_ok('select * from public.booking_attempts', '42501', null, 'admin no necesita leer intentos de reserva');

select * from finish();
rollback;