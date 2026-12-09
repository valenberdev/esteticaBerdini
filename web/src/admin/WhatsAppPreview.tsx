import { useState } from "react";
import { WhatsAppIcon } from "../Icons";
import { treatmentLabel } from "../lib/treatments";
import { buildMessage, type MessageKind, whatsAppUrl } from "../lib/whatsapp";
import type { AgendaItem } from "./api";

const titles: Record<MessageKind, string> = {
  confirmacion: "Confirmar por WhatsApp",
  reprogramacion: "Avisar el cambio",
  cancelacion: "Avisar la cancelación",
  recordatorio: "Recordar el turno",
};

type Props = {
  kind: MessageKind;
  appointment: AgendaItem;
  onClose: () => void;
};

export default function WhatsAppPreview({ kind, appointment, onClose }: Props) {
  const [text, setText] = useState(() =>
    buildMessage(kind, {
      firstName: appointment.firstName,
      treatmentLabel: treatmentLabel(
        appointment.treatmentName,
        appointment.includesLaminado,
      ),
      startsAt: appointment.startsAt,
      manageUrl: `${window.location.origin}/turno/${appointment.manageToken}`,
    }),
  );

  return (
    <section
      className="card whatsapp"
      role="dialog"
      aria-label={titles[kind]}
    >
      <h2>{titles[kind]}</h2>
      <p className="note">
        Para {appointment.firstName} {appointment.lastName}
      </p>
      <label className="whatsapp-label">
        Mensaje
        <textarea
          className="whatsapp-bubble"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
        />
      </label>
      {appointment.phoneE164 ? (
        <a
          className="button"
          href={whatsAppUrl(appointment.phoneE164, text)}
          onClick={onClose}
        >
          <WhatsAppIcon />
          Enviar por WhatsApp
        </a>
      ) : (
        <p className="error">Este turno no tiene teléfono cargado.</p>
      )}
      <button
        className="button button-secondary"
        type="button"
        onClick={onClose}
      >
        Cerrar
      </button>
    </section>
  );
}
