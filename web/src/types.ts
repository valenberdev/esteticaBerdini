export type Treatment = {
  id: number;
  slug: string;
  name: string;
  description: string;
  durationMin: number;
  priceArs: number | null;
};

export type Slot = { startsAt: string; endsAt: string };

export type AppointmentStatus = "confirmed" | "cancelled";

export type Actor = "client" | "admin";

export type Appointment = {
  id: string;
  firstName: string;
  lastName: string;
  phoneE164: string | null;
  treatmentId: number;
  includesLaminado: boolean;
  startsAt: string;
  endsAt: string;
  bufferMin: number;
  status: AppointmentStatus;
  createdBy: Actor;
  cancelledBy: Actor | null;
  manageToken: string;
  reminderSentAt: string | null;
};

export type Settings = {
  comboDurationMin: number;
  bufferMin: number;
  slotStepMin: number;
  maxActivePerPhone: number;
  cancelLimitHours: number;
  minDaysAhead: number;
  bookingHorizonDays: number;
  reminderHoursBefore: number;
  showPrices: boolean;
};

export type Block = {
  id: number;
  startsAt: string;
  endsAt: string;
  reason: string;
};

export type WeeklyHour = {
  weekday: number;
  startTime: string;
  endTime: string;
};
