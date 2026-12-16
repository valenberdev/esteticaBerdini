# Estética Andrea Berdini — Turnos

![ci](https://github.com/valenberdev/esteticaBerdini/actions/workflows/ci.yml/badge.svg)

> **English summary:** Booking system for a beauty clinic that kept its schedule in a paper planner. Clients book without creating an account and manage their appointment from a personal link; the owner gets an installable PWA with her calendar, push reminders and pre-written WhatsApp messages.
>
> - **No overlapping appointments:** a PostgreSQL exclusion constraint covers each appointment plus the break after it, even with two simultaneous bookings.
> - **Business rules in the database:** SQL functions and Row Level Security, so the frontend can't bypass them.
> - **261 automated tests** (pgTAP, Vitest, Deno), run by GitHub Actions on every push to `main`.
>
> Built with React, TypeScript, Supabase and Cloudflare Pages. The full documentation below is in Spanish.

PWA de reserva de turnos para una clínica estética. Las clientas reservan sin crear cuenta; la dueña gestiona su agenda desde el iPhone, recibe recordatorios push y avisa cambios a sus clientas por WhatsApp.

## Funcionalidades

**Clientas**

- Elegir tratamiento (con laminado de cejas opcional), día en un calendario y horario disponible.
- Reservar con nombre, apellido y celular, sin cuenta.
- Link personal para ver el turno y cancelarlo hasta 24 h antes.

**Panel de administración (PWA instalable)**

- Agenda por día, semana y mes.
- Crear, mover, cambiar la duración y cancelar turnos.
- Mensajes de WhatsApp prearmados y editables para confirmar, reprogramar, cancelar y recordar.
- Bloqueos de días completos o franjas horarias, con aviso de turnos afectados.
- Configuración de horarios, duraciones, precios y reglas de reserva.
- Notificaciones push: recordatorio antes de cada turno, nueva reserva y cancelación.

## Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, vite-plugin-pwa (service worker con Workbox).
- **Backend:** Supabase — PostgreSQL, Auth, Row Level Security, funciones SQL, pg_cron, pg_net, Vault y Edge Functions (Deno).
- **Notificaciones:** Web Push con VAPID (`web-push`).
- **Tests:** pgTAP (base de datos), Vitest + Testing Library (frontend), `deno test` (Edge Function).
- **Infraestructura:** Cloudflare Pages, GitHub Actions (CI y keep-alive).

## Arquitectura

```
Clienta (navegador) ─┐
                     ├─► PWA React (Cloudflare Pages) ─► Supabase
Dueña (PWA iPhone) ──┘                                    ├─ Postgres: tablas, RLS, funciones SQL
                                                          ├─ Auth (solo la dueña)
                                                          └─ pg_cron (cada 1 min) ─► Edge Function "dispatch" ─► Web Push ─► iPhone
GitHub Actions (cada 3 días) ─► ping (keep-alive)
```

## Decisiones técnicas

- **Las reglas de negocio viven en Postgres.** Disponibilidad, validación de reservas, límites por teléfono y por IP, y cancelaciones son funciones SQL testeadas con pgTAP. El frontend no puede saltearlas.
- **Sin turnos superpuestos, garantizado por la base.** Una restricción de exclusión (`EXCLUDE USING gist`) sobre el rango del turno más el margen entre turnos impide superposiciones incluso con dos reservas simultáneas.
- **Las clientas no pueden falsear la hora.** Las funciones que reciben `p_now` (para poder testear con fechas fijas) viven en un schema `private` que la API no expone; el público solo accede a wrappers que usan `now()`.
- **Permisos mínimos por defecto.** Se revocan los privilegios por defecto sobre tablas y funciones nuevas: nada queda expuesto por olvido, cada acceso es un `grant` explícito.
- **Avisos con outbox y claim atómico.** Un trigger encola los eventos; `dispatch_claim` toma y marca lo pendiente en una sola operación, así nada se envía dos veces.
- **Zona horaria explícita.** Todo se guarda como `timestamptz` y se calcula en `America/Argentina/Buenos_Aires`; hay tests específicos para el cambio de día entre Argentina y UTC.
- **WhatsApp sin API paga.** Links `wa.me` con el mensaje prearmado: costo cero y sin riesgo de bloqueo del número.

La especificación completa y el plan de implementación están en [`docs/superpowers`](docs/superpowers).

## Estructura

```
web/                      Frontend (React + Vite)
  src/public/             Sitio de clientas
  src/admin/              Panel de administración
  src/lib/                Funciones compartidas (fechas, teléfonos, WhatsApp, push)
  tests/                  Tests de Vitest, con la misma estructura que src/
supabase/
  migrations/             Esquema, funciones y permisos
  tests/database/         Tests pgTAP
  functions/dispatch/     Edge Function que envía las notificaciones
  seed.sql                Usuario de prueba local
docs/superpowers/         Diseño, plan y notas
```

## Desarrollo local

**Requisitos:** Node 22, Docker Desktop y Deno 2.

```bash
npm install
npm --prefix web install
npm run db:start
cp web/.env.example web/.env.local
```

Completá `web/.env.local` con la publishable key que muestra `npx supabase status` y la clave pública VAPID, y levantá el frontend:

```bash
npm --prefix web run dev
```

- Sitio de clientas: http://localhost:5173
- Panel: http://localhost:5173/admin — usuario `prueba@local.test` / `PruebaLocal123` (lo crea `seed.sql`)
- Supabase Studio: http://127.0.0.1:54323

## Tests

```bash
npm test                     # base de datos (resetea la base local antes de correr)
npm run test:functions       # Edge Function
npm --prefix web test        # frontend
npm --prefix web run lint
```

El CI corre los mismos comandos en cada push.

## Deploy

Los comandos del CLI que van a la nube llevan `--remote`.

```bash
npx supabase db push --remote
npx supabase functions deploy dispatch
npx supabase secrets set --env-file supabase/functions/.env
```

**Secretos de la Edge Function** (`supabase/functions/.env`, no se versiona): `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `DISPATCH_SECRET`.

**Vault (una sola vez, en el SQL Editor):** `dispatch_url` (URL de la función) y `dispatch_secret` (mismo valor que `DISPATCH_SECRET`). El cron los lee para llamar a la función.

**Cloudflare Pages:** root `web`, build `npm run build`, output `dist`, y las variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` y `VITE_VAPID_PUBLIC_KEY`. Se insertan al compilar: después de cambiarlas hay que redeployar.

**GitHub (keep-alive):** secretos `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`.

**Supabase Auth:** registro público deshabilitado; el usuario de la dueña se crea desde el dashboard.

## Operación

- Estado de las notificaciones: tarjeta "Notificaciones" del panel (último envío y último error).
- Ejecuciones del cron: `select * from cron.job_run_details order by start_time desc limit 5;`
- Respuestas de la función: `select status_code, content from net._http_response order by created desc limit 5;`
- Historial de envíos: tabla `notification_log`.
