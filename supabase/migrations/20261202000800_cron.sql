create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'dispatch',
  '* * * * *',
  $$
    select net.http_post(
      url := url.decrypted_secret,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || secret.decrypted_secret
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    )
    from vault.decrypted_secrets url
    join vault.decrypted_secrets secret on secret.name = 'dispatch_secret'
    where url.name = 'dispatch_url'
  $$
);