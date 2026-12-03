begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select lives_ok(
  $$select public.replace_weekly_hours('[{"weekday": 1, "start_time": "10:00", "end_time": "14:00"}]'::jsonb)$$,
  'reemplaza el horario'
);
select is((select count(*) from public.weekly_hours), 1::bigint, 'queda una sola franja');
select is((select start_time from public.weekly_hours), '10:00'::time, 'con el horario nuevo');

select throws_ok(
  $$select public.replace_weekly_hours('[
    {"weekday": 2, "start_time": "09:00", "end_time": "12:00"},
    {"weekday": 2, "start_time": "11:00", "end_time": "13:00"}
  ]'::jsonb)$$,
  'P0001', 'INVALID_INPUT', 'rechaza franjas superpuestas'
);
select is((select count(*) from public.weekly_hours), 1::bigint, 'si falla, no cambia nada');

select throws_ok(
  $$select public.replace_weekly_hours('[{"weekday": 3, "start_time": "15:00", "end_time": "13:00"}]'::jsonb)$$,
  '23514', null, 'rechaza una franja que termina antes de empezar'
);

select ok(
  has_function_privilege('authenticated', 'public.replace_weekly_hours(jsonb)', 'execute')
  and not has_function_privilege('anon', 'public.replace_weekly_hours(jsonb)', 'execute'),
  'solo Andrea puede cambiar el horario'
);

select * from finish();
rollback;