import { assertEquals } from "@std/assert";
import { type DispatchItem, payloadFor } from "../payloads.ts";

const base: Omit<DispatchItem, "kind"> = {
  appointment_id: "a1",
  first_name: "María",
  last_name: "Pérez",
  treatment_name: "Dermaplaning",
  includes_laminado: false,
  starts_at: "2026-12-08T12:00:00+00:00",
};

Deno.test("recordatorio muestra la hora en Argentina", () => {
  assertEquals(payloadFor({ ...base, kind: "reminder" }), {
    title: "Recordatorio de turno",
    body: "María Pérez · Dermaplaning · 09:00",
    url: "/admin",
  });
});

Deno.test("combo con laminado", () => {
  assertEquals(
    payloadFor({ ...base, kind: "reminder", includes_laminado: true }).body,
    "María Pérez · Dermaplaning + Laminado de cejas · 09:00",
  );
});

Deno.test("nueva reserva incluye el día", () => {
  assertEquals(payloadFor({ ...base, kind: "new_booking" }), {
    title: "Nueva reserva",
    body: "María Pérez · Dermaplaning · mar 8/12 09:00",
    url: "/admin",
  });
});

Deno.test("cancelación de clienta", () => {
  assertEquals(
    payloadFor({ ...base, kind: "client_cancel" }).title,
    "Turno cancelado",
  );
});
