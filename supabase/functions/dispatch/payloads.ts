export type DispatchKind = "reminder" | "new_booking" | "client_cancel";

export type DispatchItem = {
  kind: DispatchKind;
  appointment_id: string;
  first_name: string;
  last_name: string;
  treatment_name: string;
  includes_laminado: boolean;
  starts_at: string;
};

export type PushPayload = { title: string; body: string; url: string };

const formatter = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  weekday: "short",
  day: "numeric",
  month: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateParts = (iso: string) => {
  const parts = Object.fromEntries(
    formatter
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  return {
    time: `${parts.hour}:${parts.minute}`,
    day: `${parts.weekday.replace(".", "")} ${parts.day}/${parts.month}`,
  };
};

const titles: Record<DispatchKind, string> = {
  reminder: "Recordatorio de turno",
  new_booking: "Nueva reserva",
  client_cancel: "Turno cancelado",
};

export const payloadFor = (item: DispatchItem): PushPayload => {
  const { time, day } = dateParts(item.starts_at);
  const name = `${item.first_name} ${item.last_name}`;
  const treatment = item.includes_laminado
    ? `${item.treatment_name} + Laminado de cejas`
    : item.treatment_name;
  const when = item.kind === "reminder" ? time : `${day} ${time}`;
  return {
    title: titles[item.kind],
    body: `${name} · ${treatment} · ${when}`,
    url: "/admin",
  };
};
