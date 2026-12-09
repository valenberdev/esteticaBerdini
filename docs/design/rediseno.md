# Rediseño visual — brief

## Objetivo

Cambiar todo el aspecto visual de la app (sitio de clientas y panel de administración) a una estética pastel, delicada y cálida, basada en la plantilla de Figma "Salón de Belleza: Agenda Online" y en el flyer de la clínica. La funcionalidad no cambia.

Tono: delicado, cálido, claro.

## Qué no cambia

- Rutas, comportamiento, llamadas a la API, `src/lib/` y `supabase/`.
- Textos visibles y nombres accesibles (labels, botones, links, headings): los tests los usan.
- Asociación label/input en todos los formularios.

## Referencias

En `docs/design/referencias/` (carpeta no versionada):

| Archivo | Qué tomar |
|---|---|
| `inicio.png` | Fondo con ondas lila/rosa y frase manuscrita grande. |
| `login.png` | Pantalla "Bienvenido": título grande, inputs redondeados, botón ancho. |
| `servicios.png` | Cards de servicio con fondo pastel de color distinto cada una. |
| `fecha-hora.png` | Calendario y lista de horarios lado a lado dentro de una card. |
| `panel-final.png` | Panel inferior con esquinas superiores redondeadas y fondo rosa claro. |
| `confirmacion.png` | Check verde dentro de un círculo blanco, resumen centrado. |
| `guia-estilo.png` | Paleta y tipografía de la plantilla. **Atención:** 4 de los códigos de color escritos ahí no corresponden al color real; usar los tokens de abajo. |
| `flyer.png` | Identidad de la marca. |

La plantilla es un wireframe. No copiar imágenes de relleno, productos, carrito, pagos, registro ni login con Google.

## Tokens

```css
:root {
  --color-bg: #faf7fe;
  --color-surface: #ffffff;
  --color-rose: #fccfce;
  --color-rose-light: #fef0ef;
  --color-lilac: #efdbfd;
  --color-primary: #7b4a5e;
  --color-primary-dark: #5f3848;
  --color-text: #3a3a3a;
  --color-muted: #6f5a62;
  --color-border: #e8dfe9;
  --color-success: #a4d7bd;
  --color-error: #b3261e;
  --radius: 14px;
  --radius-card: 20px;
  --shadow-card: 0 4px 16px rgba(123, 74, 94, 0.08);
}
```

Reglas de color:

- Nunca texto blanco sobre rosa o lila (contraste 1.4:1). Sobre pastel, el texto va en `--color-text` o `--color-primary`.
- Botón principal: fondo `--color-primary`, texto blanco (7:1).
- Botón secundario: fondo `--color-rose`, texto `--color-primary` (5:1).
- `--color-muted` reemplaza al actual `#8a7179`, que no llega a 4.5:1.
- Verde solo para éxito (check de confirmación). Rojo solo para errores.
- Todo texto cumple contraste WCAG AA (4.5:1).

## Tipografía

- Montserrat 400 y 600 (más 600 itálica para títulos), autoalojada con `@fontsource/montserrat` para que funcione offline en la PWA. Reemplaza a Georgia y a la fuente del sistema.
- Títulos de pantalla: Montserrat 600 itálica, como "Agenda tu cita" de la plantilla.
- Manuscrita: solo para el nombre de la marca y la frase del inicio. Elegir entre Great Vibes y Allura (`@fontsource`) la que más se parezca a la del flyer, y mostrar ambas antes de decidir.
- Inputs con `font-size` de al menos 16px (evita el zoom automático de iOS).

## Componentes base

- Botones en forma de píldora, alto mínimo 48px: principal, secundario y de texto.
- Inputs: fondo blanco, borde 1px `--color-border`, `--radius`, alto 48px; foco con borde y anillo `--color-primary`; error con borde rojo y mensaje.
- Cards: fondo blanco, `--radius-card`, `--shadow-card`.
- Encabezado de pantalla: botón volver circular blanco con flecha, como la plantilla, y título en itálica.
- Áreas táctiles de al menos 44px.
- Respetar `env(safe-area-inset-*)`, porque el viewport usa `viewport-fit=cover`.

## Pasos

Un paso por vez. Al terminar cada uno: test, lint, build, revisión visual a 390px de ancho y commit.

1. **Base:** tokens, fuentes y estilos de botones, inputs, cards y encabezados en `index.css`.
2. **Inicio** (`HomePage`): fondo con ondas lila y rosa (SVG inline o CSS), nombre de la marca en manuscrita grande, la frase actual "Tu belleza, mi pasión" y el botón "Reservar turno". Referencia: `inicio.png`.
3. **Reserva** (`BookingPage`, `TreatmentPicker`, `DayPicker`, `SlotList`, `ClientForm`):
   - Tratamientos como cards pastel que alternan rosa, lila y rosa claro, sin imágenes. La seleccionada lleva borde de 2px `--color-primary` y check. La opción de sumar laminado va como card chica. Referencia: `servicios.png`.
   - Calendario en card blanca: días disponibles en círculo lila, día elegido en círculo malva con texto blanco, días no disponibles en gris tenue. Horarios como píldoras debajo del calendario en celulares; a la derecha del calendario desde 440px de ancho (tablet y escritorio), para que los días del calendario no queden chicos al tocarlos. Referencia: `fecha-hora.png`.
   - Datos de la clienta en un panel con fondo `--color-rose-light` y esquinas superiores redondeadas, dentro del flujo de la página (no modal). Referencia: `panel-final.png`.
4. **Confirmación y gestión** (`BookingConfirmed`, `ManageBookingPage`): bloque superior con check verde en círculo blanco, resumen del turno en card y acciones debajo. Referencia: `confirmacion.png`.
5. **Login admin** (`LoginPage`): estilo "Bienvenido" con ondas y título grande. Referencia: `login.png`.
6. **Navegación admin** (`AdminLayout`): la plantilla no tiene pantallas de administración; derivar todo del mismo lenguaje visual.
   - Barra inferior fija con las pestañas Agenda, Bloqueos y Configuración. Cada una lleva un ícono SVG dentro de un cuadrado redondeado pastel y el texto debajo, como la barra de la plantilla. La pestaña activa va en `--color-primary`. Los textos de los links no cambian.
   - "Salir" como botón de texto chico arriba a la derecha.
   - Padding inferior para que la barra no tape contenido, más el safe area.
7. **Agenda** (`AgendaPage`, `WeekView`, `DayView`, `MonthView`):
   - Día/Semana/Mes como control segmentado en píldora; anterior y siguiente como botones circulares con flecha; título del período en Montserrat 600.
   - Semana: una card por día, con el nombre del día como encabezado clickeable. Cada turno es una píldora con la hora en 600 y el nombre. El fondo indica el origen: rosa si lo reservó la clienta (`createdBy === "client"`), lila si lo cargó la admin (`"admin"`). El día de hoy lleva borde malva; los días sin turnos, una card más tenue. Los bloqueos van en gris lila con rayas diagonales.
   - Día: una card por turno, con horario, tratamiento y nombre.
   - Mes: grilla con el mismo estilo que el calendario de reserva, con la cantidad de turnos como badge malva.
8. **Turnos** (`AppointmentDetailPage`, `AppointmentForm`, `NewAppointmentPage`, `WhatsAppPreview`):
   - Contenido en cards.
   - "Enviar por WhatsApp" como botón principal con ícono de WhatsApp. El verde de WhatsApp con texto blanco no llega al contraste mínimo.
   - "Cancelar turno" como botón con borde rojo.
9. **Bloqueos y configuración** (`BlocksPage`, `BlockForm`, `SettingsPage`, `GeneralSettingsForm`, `TreatmentsEditor`, `HoursEditor`, `NotificationsCard`): cards; los `details`/`summary` con chevron que rota al abrir.
10. **Cierre:**
    - Estilo de `NotFoundPage`.
    - `theme_color` y `background_color` en `web/vite.config.ts` y `theme-color` en `web/index.html` pasan a `#faf7fe`.
    - Limpiar de `index.css` las clases que hayan quedado sin uso.

## Fuera de alcance

- Modo oscuro.
- Fotos o ilustraciones.
- Íconos de la app (se regeneran después).
- Cambios de textos.
- Animaciones más allá de transiciones cortas.

## Forma de trabajo

- Rama `feat/rediseno`. Cloudflare Pages genera una URL de preview por rama, para mostrar los cambios antes de mergear a `main`.
- Frenar al final de cada paso y esperar revisión antes de seguir.
