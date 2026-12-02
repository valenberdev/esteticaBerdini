create schema if not exists private;

create table public.treatments (
  id smallint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  duration_min integer not null check (duration_min > 0),
  price_ars integer check (price_ars is null or price_ars >= 0),
  active boolean not null default true,
  sort_order integer not null default 0
);

create table public.settings (
  id boolean primary key default true check (id),
  combo_duration_min integer not null check (combo_duration_min > 0),
  buffer_min integer not null check (buffer_min >= 0),
  slot_step_min integer not null check (slot_step_min > 0),
  max_active_per_phone integer not null check (max_active_per_phone > 0),
  cancel_limit_hours integer not null check (cancel_limit_hours >= 0),
  min_days_ahead integer not null check (min_days_ahead >= 0),
  booking_horizon_days integer not null check (booking_horizon_days > 0),
  reminder_hours_before integer not null check (reminder_hours_before > 0),
  show_prices boolean not null default false
);

create table public.weekly_hours (
  id integer generated always as identity primary key,
  weekday smallint not null check (weekday between 1 and 7),
  start_time time not null,
  end_time time not null,
  check (start_time < end_time)
);

create table public.blocks (
  id integer generated always as identity primary key,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text not null default '',
  check (starts_at < ends_at)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (length(trim(first_name)) between 1 and 60),
  last_name text not null check (length(trim(last_name)) between 1 and 60),
  phone_e164 text check (phone_e164 ~ '^\+549\d{10}$'),
  treatment_id smallint not null references public.treatments (id),
  includes_laminado boolean not null default false,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  buffer_min integer not null check (buffer_min >= 0),
  blocked_until timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_by text not null check (created_by in ('client', 'admin')),
  cancelled_by text check (cancelled_by in ('client', 'admin')),
  cancelled_at timestamptz,
  manage_token text not null unique default translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_'),
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  check (starts_at < ends_at),
  constraint appointments_no_overlap exclude using gist (
    tstzrange(starts_at, blocked_until, '[)') with &&
  ) where (status = 'confirmed')
);

create index appointments_starts_at_idx on public.appointments (starts_at);
create index appointments_phone_idx on public.appointments (phone_e164) where status = 'confirmed';

create table public.push_subscriptions (
  id integer generated always as identity primary key,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create table public.notification_log (
  id bigint generated always as identity primary key,
  kind text not null,
  appointment_id uuid references public.appointments (id) on delete set null,
  ok boolean not null,
  error text,
  created_at timestamptz not null default now()
);

create table public.notification_outbox (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('new_booking', 'client_cancel')),
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table public.booking_attempts (
  id bigint generated always as identity primary key,
  ip text not null,
  created_at timestamptz not null default now()
);

create index booking_attempts_ip_created_idx on public.booking_attempts (ip, created_at);

create function private.treatment_id(p_slug text)
returns smallint
language sql
stable
set search_path = ''
as $$
  select id from public.treatments where slug = p_slug
$$;

create function private.appointments_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.includes_laminado and exists (
    select 1 from public.treatments t
    where t.id = new.treatment_id and t.slug = 'laminado-cejas'
  ) then
    raise exception 'INVALID_COMBO';
  end if;

  new.blocked_until := new.ends_at + make_interval(mins => new.buffer_min);

  if tg_op = 'UPDATE' then
    if new.starts_at is distinct from old.starts_at then
      new.reminder_sent_at := null;
    end if;
    if new.status = 'cancelled' and old.status <> 'cancelled' then
      new.cancelled_at := now();
    end if;
  end if;

  return new;
end;
$$;

create trigger appointments_before_write
before insert or update on public.appointments
for each row execute function private.appointments_before_write();