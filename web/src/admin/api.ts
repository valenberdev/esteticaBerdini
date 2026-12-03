import { supabase } from "../lib/supabase";
import type {
  Appointment,
  Block,
  WeeklyHour,
  Settings,
  Treatment,
} from "../types";
import { endsAtFrom } from "../lib/dates";

export type NotificationStatus = {
  subscriptions: number;
  lastOkAt: string | null;
  lastError: { message: string; at: string } | null;
};

export const savePushSubscription = async (
  subscription: PushSubscriptionJSON,
): Promise<void> => {
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      endpoint: subscription.endpoint,
      p256dh: subscription.keys?.p256dh,
      auth: subscription.keys?.auth,
    },
    { onConflict: "endpoint" },
  );
  if (error) throw error;
};

export const getNotificationStatus = async (): Promise<NotificationStatus> => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [subs, ok, failed] = await Promise.all([
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("notification_log")
      .select("created_at")
      .eq("ok", true)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("notification_log")
      .select("error, created_at")
      .eq("ok", false)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  if (subs.error) throw subs.error;
  if (ok.error) throw ok.error;
  if (failed.error) throw failed.error;
  const lastFailed = failed.data[0];
  return {
    subscriptions: subs.count ?? 0,
    lastOkAt: ok.data[0]?.created_at ?? null,
    lastError: lastFailed
      ? {
          message: lastFailed.error ?? "error desconocido",
          at: lastFailed.created_at,
        }
      : null,
  };
};

export type AgendaItem = Appointment & { treatmentName: string };

type AppointmentRow = {
  id: string;
  first_name: string;
  last_name: string;
  phone_e164: string | null;
  treatment_id: number;
  includes_laminado: boolean;
  starts_at: string;
  ends_at: string;
  buffer_min: number;
  status: Appointment["status"];
  created_by: Appointment["createdBy"];
  cancelled_by: Appointment["cancelledBy"];
  manage_token: string;
  reminder_sent_at: string | null;
  treatments: { name: string } | null;
};

export const toAgendaItem = (row: AppointmentRow): AgendaItem => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  phoneE164: row.phone_e164,
  treatmentId: row.treatment_id,
  includesLaminado: row.includes_laminado,
  startsAt: row.starts_at,
  endsAt: row.ends_at,
  bufferMin: row.buffer_min,
  status: row.status,
  createdBy: row.created_by,
  cancelledBy: row.cancelled_by,
  manageToken: row.manage_token,
  reminderSentAt: row.reminder_sent_at,
  treatmentName: row.treatments?.name ?? "",
});

export const listAppointments = async (
  fromIso: string,
  toIso: string,
): Promise<AgendaItem[]> => {
  const { data, error } = await supabase
    .from("appointments")
    .select("*, treatments(name)")
    .eq("status", "confirmed")
    .gte("starts_at", fromIso)
    .lt("starts_at", toIso)
    .order("starts_at");
  if (error) throw error;
  return (data as AppointmentRow[]).map(toAgendaItem);
};

export const listBlocks = async (
  fromIso: string,
  toIso: string,
): Promise<Block[]> => {
  const { data, error } = await supabase
    .from("blocks")
    .select("id, starts_at, ends_at, reason")
    .lt("starts_at", toIso)
    .gt("ends_at", fromIso)
    .order("starts_at");
  if (error) throw error;
  return data.map((b) => ({
    id: b.id,
    startsAt: b.starts_at,
    endsAt: b.ends_at,
    reason: b.reason,
  }));
};

export const listWeeklyHours = async (): Promise<WeeklyHour[]> => {
  const { data, error } = await supabase
    .from("weekly_hours")
    .select("weekday, start_time, end_time")
    .order("weekday")
    .order("start_time");
  if (error) throw error;
  return data.map((h) => ({
    weekday: h.weekday,
    startTime: h.start_time,
    endTime: h.end_time,
  }));
};

export type AdminAppointmentInput = {
  firstName: string;
  lastName: string;
  phoneE164: string | null;
  treatmentId: number;
  includesLaminado: boolean;
  startsAt: string;
  durationMin: number;
  bufferMin: number;
};

const agendaSelect = "*, treatments(name)";

export const listTreatments = async (): Promise<Treatment[]> => {
  const { data, error } = await supabase
    .from("treatments")
    .select("id, slug, name, description, duration_min, price_ars")
    .eq("active", true)
    .order("sort_order");
  if (error) throw error;
  return data.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    description: t.description,
    durationMin: t.duration_min,
    priceArs: t.price_ars,
  }));
};

export const getSettings = async (): Promise<Settings> => {
  const { data, error } = await supabase.from("settings").select("*").single();
  if (error) throw error;
  return {
    comboDurationMin: data.combo_duration_min,
    bufferMin: data.buffer_min,
    slotStepMin: data.slot_step_min,
    maxActivePerPhone: data.max_active_per_phone,
    cancelLimitHours: data.cancel_limit_hours,
    minDaysAhead: data.min_days_ahead,
    bookingHorizonDays: data.booking_horizon_days,
    reminderHoursBefore: data.reminder_hours_before,
    showPrices: data.show_prices,
  };
};

export const getAppointment = async (
  id: string,
): Promise<AgendaItem | null> => {
  const { data, error } = await supabase
    .from("appointments")
    .select(agendaSelect)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? toAgendaItem(data as AppointmentRow) : null;
};

export const createAppointment = async (
  input: AdminAppointmentInput,
): Promise<AgendaItem> => {
  const { data, error } = await supabase
    .from("appointments")
    .insert({
      first_name: input.firstName,
      last_name: input.lastName,
      phone_e164: input.phoneE164,
      treatment_id: input.treatmentId,
      includes_laminado: input.includesLaminado,
      starts_at: input.startsAt,
      ends_at: endsAtFrom(input.startsAt, input.durationMin),
      buffer_min: input.bufferMin,
      created_by: "admin",
    })
    .select(agendaSelect)
    .single();
  if (error) throw error;
  return toAgendaItem(data as AppointmentRow);
};

export const updateAppointment = async (
  id: string,
  startsAt: string,
  durationMin: number,
): Promise<AgendaItem> => {
  const { data, error } = await supabase
    .from("appointments")
    .update({ starts_at: startsAt, ends_at: endsAtFrom(startsAt, durationMin) })
    .eq("id", id)
    .select(agendaSelect)
    .single();
  if (error) throw error;
  return toAgendaItem(data as AppointmentRow);
};

export const cancelAppointment = async (id: string): Promise<AgendaItem> => {
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: "cancelled", cancelled_by: "admin" })
    .eq("id", id)
    .select(agendaSelect)
    .single();
  if (error) throw error;
  return toAgendaItem(data as AppointmentRow);
};

export const isWithinBusinessHours = async (
  startsAt: string,
  endsAt: string,
): Promise<boolean> => {
  const { data, error } = await supabase.rpc("is_within_business_hours", {
    p_starts: startsAt,
    p_ends: endsAt,
  });
  if (error) throw error;
  return data as boolean;
};

export type BlockInput = { startsAt: string; endsAt: string; reason: string };

export const listOverlappingAppointments = async (
  fromIso: string,
  toIso: string,
): Promise<AgendaItem[]> => {
  const { data, error } = await supabase
    .from("appointments")
    .select(agendaSelect)
    .eq("status", "confirmed")
    .lt("starts_at", toIso)
    .gt("ends_at", fromIso)
    .order("starts_at");
  if (error) throw error;
  return (data as AppointmentRow[]).map(toAgendaItem);
};

export const listUpcomingBlocks = async (): Promise<Block[]> => {
  const { data, error } = await supabase
    .from("blocks")
    .select("id, starts_at, ends_at, reason")
    .gt("ends_at", new Date().toISOString())
    .order("starts_at");
  if (error) throw error;
  return data.map((b) => ({
    id: b.id,
    startsAt: b.starts_at,
    endsAt: b.ends_at,
    reason: b.reason,
  }));
};

export const createBlock = async (input: BlockInput): Promise<Block> => {
  const { data, error } = await supabase
    .from("blocks")
    .insert({
      starts_at: input.startsAt,
      ends_at: input.endsAt,
      reason: input.reason,
    })
    .select("id, starts_at, ends_at, reason")
    .single();
  if (error) throw error;
  return {
    id: data.id,
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    reason: data.reason,
  };
};

export const deleteBlock = async (id: number): Promise<void> => {
  const { error } = await supabase.from("blocks").delete().eq("id", id);
  if (error) throw error;
};

export type AdminTreatment = Treatment & { active: boolean };

export type TreatmentPatch = {
  durationMin?: number;
  priceArs?: number | null;
  active?: boolean;
};

const settingsColumns: Record<keyof Settings, string> = {
  comboDurationMin: "combo_duration_min",
  bufferMin: "buffer_min",
  slotStepMin: "slot_step_min",
  maxActivePerPhone: "max_active_per_phone",
  cancelLimitHours: "cancel_limit_hours",
  minDaysAhead: "min_days_ahead",
  bookingHorizonDays: "booking_horizon_days",
  reminderHoursBefore: "reminder_hours_before",
  showPrices: "show_prices",
};

export const listAllTreatments = async (): Promise<AdminTreatment[]> => {
  const { data, error } = await supabase
    .from("treatments")
    .select("id, slug, name, description, duration_min, price_ars, active")
    .order("sort_order");
  if (error) throw error;
  return data.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    description: t.description,
    durationMin: t.duration_min,
    priceArs: t.price_ars,
    active: t.active,
  }));
};

export const updateTreatment = async (
  id: number,
  patch: TreatmentPatch,
): Promise<void> => {
  const row: Record<string, unknown> = {};
  if (patch.durationMin !== undefined) row.duration_min = patch.durationMin;
  if (patch.priceArs !== undefined) row.price_ars = patch.priceArs;
  if (patch.active !== undefined) row.active = patch.active;
  const { error } = await supabase.from("treatments").update(row).eq("id", id);
  if (error) throw error;
};

export const updateSettings = async (
  patch: Partial<Settings>,
): Promise<void> => {
  const row = Object.fromEntries(
    Object.entries(patch).map(([key, value]) => [
      settingsColumns[key as keyof Settings],
      value,
    ]),
  );
  const { error } = await supabase.from("settings").update(row).eq("id", true);
  if (error) throw error;
};

export const replaceWeeklyHours = async (
  hours: WeeklyHour[],
): Promise<void> => {
  const { error } = await supabase.rpc("replace_weekly_hours", {
    p_hours: hours.map((h) => ({
      weekday: h.weekday,
      start_time: h.startTime,
      end_time: h.endTime,
    })),
  });
  if (error) throw error;
};
