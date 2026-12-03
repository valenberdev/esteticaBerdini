import { supabase } from "../lib/supabase";
import type { Slot, Treatment } from "../types";

export type Catalog = {
  treatments: Treatment[];
  comboDurationMin: number;
  minDaysAhead: number;
  bookingHorizonDays: number;
  showPrices: boolean;
  openWeekdays: number[];
};

export type BookingInput = {
  treatmentId: number;
  withLaminado: boolean;
  startsAt: string;
  firstName: string;
  lastName: string;
  phoneE164: string;
};

export type BookingResult = { appointmentId: string; manageToken: string };

type CatalogRow = {
  treatments: {
    id: number;
    slug: string;
    name: string;
    description: string;
    duration_min: number;
    price_ars: number | null;
  }[];
  combo_duration_min: number;
  min_days_ahead: number;
  booking_horizon_days: number;
  show_prices: boolean;
  open_weekdays: number[];
};

export const getCatalog = async (): Promise<Catalog> => {
  const { data, error } = await supabase.rpc("public_catalog");
  if (error) throw error;
  const row = data as CatalogRow;
  return {
    treatments: row.treatments.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      description: t.description,
      durationMin: t.duration_min,
      priceArs: t.price_ars,
    })),
    comboDurationMin: row.combo_duration_min,
    minDaysAhead: row.min_days_ahead,
    bookingHorizonDays: row.booking_horizon_days,
    showPrices: row.show_prices,
    openWeekdays: row.open_weekdays,
  };
};

export const getSlots = async (
  day: string,
  treatmentId: number,
  withLaminado: boolean,
): Promise<Slot[]> => {
  const { data, error } = await supabase.rpc("available_slots", {
    p_from: day,
    p_to: day,
    p_treatment_id: treatmentId,
    p_includes_laminado: withLaminado,
  });
  if (error) throw error;
  return (data as { starts_at: string; ends_at: string }[]).map((s) => ({
    startsAt: s.starts_at,
    endsAt: s.ends_at,
  }));
};

export const createBooking = async (
  input: BookingInput,
): Promise<BookingResult> => {
  const { data, error } = await supabase.rpc("create_booking", {
    p_treatment_id: input.treatmentId,
    p_includes_laminado: input.withLaminado,
    p_starts_at: input.startsAt,
    p_first_name: input.firstName,
    p_last_name: input.lastName,
    p_phone: input.phoneE164,
  });
  if (error) throw error;
  const row = (data as { appointment_id: string; manage_token: string }[])[0];
  return { appointmentId: row.appointment_id, manageToken: row.manage_token };
};

export type BookingView = {
  firstName: string;
  treatmentName: string;
  includesLaminado: boolean;
  startsAt: string;
  endsAt: string;
  status: "confirmed" | "cancelled";
  canCancel: boolean;
};

type BookingRow = {
  first_name: string;
  treatment_name: string;
  includes_laminado: boolean;
  starts_at: string;
  ends_at: string;
  status: "confirmed" | "cancelled";
  can_cancel: boolean;
};

export const getBooking = async (
  token: string,
): Promise<BookingView | null> => {
  const { data, error } = await supabase.rpc("get_booking", { p_token: token });
  if (error) throw error;
  const row = (data as BookingRow[])[0];
  if (!row) return null;
  return {
    firstName: row.first_name,
    treatmentName: row.treatment_name,
    includesLaminado: row.includes_laminado,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    canCancel: row.can_cancel,
  };
};

export const cancelBooking = async (token: string): Promise<void> => {
  const { error } = await supabase.rpc("cancel_booking", { p_token: token });
  if (error) throw error;
};
