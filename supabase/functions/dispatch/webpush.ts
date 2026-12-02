import webpush from "web-push";
import type { SendResult, Sub } from "./handler.ts";
import type { PushPayload } from "./payloads.ts";

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

export const sendPush = async (
  sub: Sub,
  payload: PushPayload,
): Promise<SendResult> => {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload),
      { TTL: 3600 },
    );
    return { ok: true, gone: false };
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode;
    return {
      ok: false,
      gone: statusCode === 404 || statusCode === 410,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};
