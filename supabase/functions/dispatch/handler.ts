import { type DispatchItem, payloadFor, type PushPayload } from "./payloads.ts";

export type Sub = { endpoint: string; p256dh: string; auth: string };

export type SendResult = { ok: boolean; gone: boolean; error?: string };

export type LogEntry = {
  kind: string;
  appointmentId: string | null;
  ok: boolean;
  error?: string;
};

export type DispatchDeps = {
  claim: () => Promise<DispatchItem[]>;
  subscriptions: () => Promise<Sub[]>;
  send: (sub: Sub, payload: PushPayload) => Promise<SendResult>;
  deleteSub: (endpoint: string) => Promise<void>;
  log: (entry: LogEntry) => Promise<void>;
};

export const handleDispatch = async (deps: DispatchDeps) => {
  const items = await deps.claim();
  if (items.length === 0) return { sent: 0, failed: 0 };

  let active = await deps.subscriptions();
  let sent = 0;
  let failed = 0;

  for (const item of items) {
    const entry = { kind: item.kind, appointmentId: item.appointment_id };

    if (active.length === 0) {
      failed++;
      await deps.log({ ...entry, ok: false, error: "no subscriptions" });
      continue;
    }

    const payload = payloadFor(item);

    for (const sub of [...active]) {
      const result = await deps.send(sub, payload);
      if (result.ok) {
        sent++;
        await deps.log({ ...entry, ok: true });
        continue;
      }
      failed++;
      if (result.gone) {
        active = active.filter((s) => s.endpoint !== sub.endpoint);
        await deps.deleteSub(sub.endpoint);
      }
      await deps.log({
        ...entry,
        ok: false,
        error: result.gone
          ? "subscription gone"
          : (result.error ?? "unknown error"),
      });
    }
  }

  return { sent, failed };
};
