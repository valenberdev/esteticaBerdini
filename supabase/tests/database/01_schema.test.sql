begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select is((select count(*) from treatments), 9::bigint, '9 tratamientos');
select is((select duration_min from treatments where slug = 'extensiones-pestanas'), 90, 'pestañas dura 90');
select is((select combo_duration_min from settings), 120, 'combo dura 120');
select is((select count(*) from weekly_hours), 8::bigint, 'lunes a jueves con 2 franjas');

insert into appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by)
values ('A', 'B', private.treatment_id('dermaplaning'), '2026-12-08 09:00-03', '2026-12-08 10:00-03', 15, 'admin');

select throws_ok(
  $$insert into appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by)
    values ('C', 'D', private.treatment_id('dermaplaning'), '2026-12-08 10:10-03', '2026-12-08 11:10-03', 15, 'admin')$$,
  '23P01', null, 'superpone dentro del buffer'
);

select lives_ok(
  $$insert into appointments (first_name, last_name, treatment_id, starts_at, ends_at, buffer_min, created_by)
    values ('C', 'D', private.treatment_id('dermaplaning'), '2026-12-08 10:15-03', '2026-12-08 11:15-03', 15, 'admin')$$,
  'respeta 15 min de buffer'
);

select throws_ok(
  $$insert into appointments (first_name, last_name, treatment_id, includes_laminado, starts_at, ends_at, buffer_min, created_by)
    values ('E', 'F', private.treatment_id('laminado-cejas'), true, '2026-12-09 09:00-03', '2026-12-09 11:00-03', 15, 'admin')$$,
  'P0001', 'INVALID_COMBO', 'laminado más laminado no se permite'
);

select * from finish();
rollback;