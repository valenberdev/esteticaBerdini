import { formatTurno } from "./dates";

export type MessageKind =
  | "confirmacion"
  | "reprogramacion"
  | "cancelacion"
  | "recordatorio";

export type MessageData = {
  firstName: string;
  treatmentLabel: string;
  startsAt: string;
  manageUrl: string;
};

const templates: Record<MessageKind, (d: MessageData, when: string) => string> =
  {
    confirmacion: (d, when) =>
      `¡Hola ${d.firstName}! Te confirmo tu turno de ${d.treatmentLabel} el ${when} hs.\n` +
      `Si necesitás cancelarlo, podés hacerlo desde acá: ${d.manageUrl}\n` +
      `¡Te espero! Andrea`,
    reprogramacion: (d, when) =>
      `Hola ${d.firstName}, te aviso que cambié tu turno de ${d.treatmentLabel}: ahora es el ${when} hs.\n` +
      `Podés verlo acá: ${d.manageUrl}\n` +
      `Cualquier cosa me escribís. Andrea`,
    cancelacion: (d, when) =>
      `Hola ${d.firstName}, lamentablemente tuve que cancelar tu turno de ${d.treatmentLabel} del ${when} hs.\n` +
      `Escribime y buscamos otro horario. Disculpá las molestias. Andrea`,
    recordatorio: (d, when) =>
      `¡Hola ${d.firstName}! Te recuerdo tu turno de ${d.treatmentLabel} el ${when} hs.\n` +
      `Si no podés venir, avisame por acá. ¡Te espero! Andrea`,
  };

export const buildMessage = (kind: MessageKind, data: MessageData): string =>
  templates[kind](data, formatTurno(data.startsAt));

export const whatsAppUrl = (phoneE164: string, text: string): string =>
  `https://wa.me/${phoneE164.replace("+", "")}?text=${encodeURIComponent(text)}`;
