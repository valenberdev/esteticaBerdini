type ApiError = { code?: string; message: string };

export const adminErrorMessage = (error: ApiError): string => {
  if (error.code === "23P01")
    return "Ya hay un turno en ese horario (contando los 15 minutos entre turnos).";
  if (error.message === "INVALID_COMBO")
    return "El laminado no se puede sumar a sí mismo.";
  if (error.code === "23514" && error.message.includes("phone"))
    return "El teléfono no tiene un formato válido.";
  return "No se pudo guardar. Probá de nuevo.";
};
