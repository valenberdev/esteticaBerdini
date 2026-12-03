create function public.public_catalog()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'treatments', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', t.id,
          'slug', t.slug,
          'name', t.name,
          'description', t.description,
          'duration_min', t.duration_min,
          'price_ars', case when s.show_prices then t.price_ars end
        )
        order by t.sort_order
      )
      from public.treatments t
      where t.active
    ), '[]'::jsonb),
    'combo_duration_min', s.combo_duration_min,
    'min_days_ahead', s.min_days_ahead,
    'booking_horizon_days', s.booking_horizon_days,
    'show_prices', s.show_prices,
    'open_weekdays', coalesce((
      select jsonb_agg(distinct wh.weekday order by wh.weekday)
      from public.weekly_hours wh
    ), '[]'::jsonb)
  )
  from public.settings s
$$;

grant execute on function public.public_catalog() to anon, authenticated;