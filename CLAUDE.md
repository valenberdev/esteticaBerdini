# Estética Andrea Berdini — PWA de turnos

PWA de turnos para una clínica estética de Bahía Blanca. Las clientas reservan sin cuenta desde `/reservar`; la dueña administra la agenda desde `/admin` (la usa instalada en iPhone).

## Estructura

- `web/`: frontend React 19 + TypeScript + Vite + React Router + vite-plugin-pwa.
  - `src/public/`: sitio de clientas (reserva, confirmación, gestión del turno).
  - `src/admin/`: panel de administración (agenda, turnos, bloqueos, configuración).
  - `src/lib/`: utilidades compartidas (fechas, teléfonos, tratamientos, WhatsApp, push).
  - `src/index.css`: todos los estilos.
  - `tests/`: tests de Vitest + Testing Library, espejo de `src/`.
- `supabase/`: migraciones, tests pgTAP, seed y la Edge Function `dispatch`.
- `docs/superpowers/`: spec y plan originales.
- `docs/design/`: brief de diseño y referencias visuales.

## Comandos (Git Bash, desde la raíz del repo)

- Frontend: `npm --prefix web test && npm --prefix web run lint && npm --prefix web run build`
- Dev server: `npm --prefix web run dev`
- Base de datos (solo si tocás `supabase/`, requiere Docker): `npm test`

Antes de cada commit tienen que pasar test, lint y build del frontend. Si algo falla, no se commitea.

## Reglas de código

- TypeScript estricto, comillas dobles, punto y coma.
- Sin comentarios en el código.
- No agregar dependencias sin pedirlo, salvo las que indique el brief de diseño.
- No tocar `supabase/`, `src/lib/` ni los `api.ts` salvo que la tarea lo pida.

## Tests

- Los tests buscan por texto visible y por rol/nombre accesible (`getByRole("button", { name: "Guardar" })`, `getByLabelText("Celular")`, etc.).
- No cambiar textos visibles, labels, nombres de botones o links, ni headings sin revisar antes `web/tests/`. Si un cambio de texto es necesario, preguntar primero.
- Cada input mantiene su `<label>` asociado.
- Íconos decorativos con `aria-hidden="true"`; si un botón pasa a ser solo ícono, su `aria-label` tiene que coincidir con el nombre que usan los tests.

## Commits

- Commits chicos, uno por cambio coherente (una pantalla o un componente).
- Mensaje de una línea con prefijo convencional: `feat:`, `fix:`, `style:`, `refactor:`, `test:`, `docs:`, `chore:`.
- Sin líneas de atribución (`Co-Authored-By`, enlaces de sesión).

## Rediseño visual en curso

Seguir `docs/design/rediseno.md`. Trabajar un paso por vez y frenar al final de cada paso para revisión.
