do $$
declare
  t text;
begin
  foreach t in array array[
    'treatments', 'settings', 'weekly_hours', 'blocks', 'appointments',
    'push_subscriptions', 'notification_log', 'notification_outbox', 'booking_attempts'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  foreach t in array array[
    'treatments', 'settings', 'weekly_hours', 'blocks', 'appointments',
    'push_subscriptions', 'notification_log', 'notification_outbox'
  ] loop
    execute format(
      'create policy admin_all on public.%I for all to authenticated using (true) with check (true)',
      t
    );
  end loop;
end;
$$;

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on table public.booking_attempts from authenticated;

alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated, public;

revoke all on schema private from public;