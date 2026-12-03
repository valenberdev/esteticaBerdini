export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest}`;
};

export const treatmentLabel = (
  name: string,
  includesLaminado: boolean,
): string => (includesLaminado ? `${name} + Laminado de cejas` : name);

export const bookingDuration = (
  durationMin: number,
  withLaminado: boolean,
  comboDurationMin: number,
): number => (withLaminado ? comboDurationMin : durationMin);

export const formatPrice = (amount: number): string =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);

export const LAMINADO_SLUG = "laminado-cejas";
