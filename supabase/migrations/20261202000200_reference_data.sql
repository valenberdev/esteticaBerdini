insert into public.treatments (slug, name, description, duration_min, sort_order) values
  ('extensiones-pestanas', 'Extensiones de pestañas', 'Más longitud, volumen y una mirada única.', 90, 1),
  ('laminado-cejas', 'Laminado de cejas', 'Cejas más prolijas, definidas y con forma natural.', 60, 2),
  ('microneedling-exosomas', 'Microneedling con exosomas', 'Estimula la regeneración celular, mejora la textura y la calidad de la piel.', 60, 3),
  ('dermaplaning', 'Dermaplaning', 'Piel más lisa, luminosa y libre de células muertas.', 60, 4),
  ('radiofrecuencia-tripolar', 'Radiofrecuencia tripolar', 'Reafirma, estimula el colágeno y mejora la elasticidad de la piel.', 60, 5),
  ('peeling-acidos', 'Peeling con ácidos', 'Renueva la piel, unifica el tono y aporta luminosidad.', 60, 6),
  ('alisado-arrugas', 'Alisado cosmético para arrugas', 'Suaviza líneas de expresión, mejora la textura y devuelve firmeza a la piel.', 60, 7),
  ('limpieza-facial', 'Limpieza facial completa con extracciones', 'Piel limpia, oxigenada y sin impurezas. Incluye extracción de comedones y quistes de milium.', 60, 8),
  ('shock-hidratacion', 'Shock de hidratación', 'Tratamiento intensivo que nutre en profundidad, restaura la barrera cutánea y devuelve frescura y vitalidad a la piel.', 60, 9);

insert into public.settings (
  combo_duration_min, buffer_min, slot_step_min, max_active_per_phone,
  cancel_limit_hours, min_days_ahead, booking_horizon_days, reminder_hours_before, show_prices
) values (120, 15, 15, 2, 24, 1, 60, 2, false);

insert into public.weekly_hours (weekday, start_time, end_time)
select d, v.start_time, v.end_time
from generate_series(1, 4) as d
cross join (values ('09:00'::time, '12:30'::time), ('13:15'::time, '15:30'::time)) as v (start_time, end_time);