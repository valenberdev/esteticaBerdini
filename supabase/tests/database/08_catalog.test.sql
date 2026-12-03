begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select is(jsonb_array_length(public.public_catalog() -> 'treatments'), 9, '9 tratamientos activos');
select is(public.public_catalog() -> 'treatments' -> 0 ->> 'name', 'Extensiones de pestañas', 'ordenados como el flyer');
select is(public.public_catalog() -> 'open_weekdays', '[1, 2, 3, 4]'::jsonb, 'días de atención');

update public.treatments set price_ars = 15000 where slug = 'dermaplaning';
select is(
  (select t ->> 'price_ars' from jsonb_array_elements(public.public_catalog() -> 'treatments') t where t ->> 'slug' = 'dermaplaning'),
  null, 'precios ocultos por defecto'
);

update public.settings set show_prices = true;
select is(
  (select t ->> 'price_ars' from jsonb_array_elements(public.public_catalog() -> 'treatments') t where t ->> 'slug' = 'dermaplaning'),
  '15000', 'precios visibles si Andrea lo activa'
);

update public.treatments set active = false where slug = 'peeling-acidos';
select is(jsonb_array_length(public.public_catalog() -> 'treatments'), 8, 'oculta tratamientos inactivos');

select is(
  has_function_privilege('anon', 'public.public_catalog()', 'execute'),
  true, 'las clientas pueden leer el catálogo'
);

select * from finish();
rollback;