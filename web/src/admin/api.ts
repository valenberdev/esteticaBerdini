import { supabase } from "../lib/supabase";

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
