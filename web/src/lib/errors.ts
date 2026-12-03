const messages: Record<string, string> = {
  SLOT_UNAVAILABLE: "Ese horario se acaba de ocupar. Elegí otro, por favor.",
  PHONE_LIMIT: "Ya tenés el máximo de turnos reservados con este teléfono.",
  CANCEL_TOO_LATE:
    "Ya no se puede cancelar desde acá: escribile a Andrea por WhatsApp.",
  INVALID_INPUT: "Revisá tus datos e intentá de nuevo.",
  INVALID_COMBO: "Esa combinación de tratamientos no está disponible.",
  TOO_MANY_ATTEMPTS:
    "Hiciste muchas reservas seguidas. Probá de nuevo en un rato.",
  NOT_FOUND: "No encontramos este turno.",
  ALREADY_CANCELLED: "Este turno ya estaba cancelado.",
};

const fallback = "Algo salió mal. Probá de nuevo en un rato.";

export const bookingErrorMessage = (error: {
  code?: string;
  message: string;
}): string => {
  if (error.code === "23P01") return messages.SLOT_UNAVAILABLE;
  return messages[error.message] ?? fallback;
};
