import { assertEquals } from "@std/assert";
import {
  type DispatchDeps,
  handleDispatch,
  type LogEntry,
  type SendResult,
  type Sub,
} from "../handler.ts";
import type { DispatchItem } from "../payloads.ts";

const item = (id: string): DispatchItem => ({
  kind: "reminder",
  appointment_id: id,
  first_name: "María",
  last_name: "Pérez",
  treatment_name: "Dermaplaning",
  includes_laminado: false,
  starts_at: "2026-12-08T12:00:00+00:00",
});

const sub = (endpoint: string): Sub => ({ endpoint, p256dh: "k", auth: "a" });

const fakeDeps = (
  items: DispatchItem[],
  subs: Sub[],
  results: Record<string, SendResult>,
) => {
  const calls = {
    sent: [] as string[],
    deleted: [] as string[],
    logs: [] as LogEntry[],
    subscriptionsCalled: false,
  };
  const deps: DispatchDeps = {
    claim: () => Promise.resolve(items),
    subscriptions: () => {
      calls.subscriptionsCalled = true;
      return Promise.resolve(subs);
    },
    send: (s) => {
      calls.sent.push(s.endpoint);
      return Promise.resolve(results[s.endpoint] ?? { ok: true, gone: false });
    },
    deleteSub: (endpoint) => {
      calls.deleted.push(endpoint);
      return Promise.resolve();
    },
    log: (entry) => {
      calls.logs.push(entry);
      return Promise.resolve();
    },
  };
  return { deps, calls };
};

Deno.test("envía a todas las suscripciones y registra", async () => {
  const { deps, calls } = fakeDeps([item("a1")], [sub("e1"), sub("e2")], {});
  assertEquals(await handleDispatch(deps), { sent: 2, failed: 0 });
  assertEquals(calls.sent, ["e1", "e2"]);
  assertEquals(
    calls.logs.map((l) => l.ok),
    [true, true],
  );
});

Deno.test("suscripción vencida se borra y se registra", async () => {
  const { deps, calls } = fakeDeps([item("a1")], [sub("e1")], {
    e1: { ok: false, gone: true },
  });
  assertEquals(await handleDispatch(deps), { sent: 0, failed: 1 });
  assertEquals(calls.deleted, ["e1"]);
  assertEquals(calls.logs[0], {
    kind: "reminder",
    appointmentId: "a1",
    ok: false,
    error: "subscription gone",
  });
});

Deno.test(
  "una suscripción vencida no se reintenta en el mismo ciclo",
  async () => {
    const { deps, calls } = fakeDeps([item("a1"), item("a2")], [sub("e1")], {
      e1: { ok: false, gone: true },
    });
    await handleDispatch(deps);
    assertEquals(calls.sent, ["e1"]);
    assertEquals(calls.logs[1].error, "no subscriptions");
  },
);

Deno.test("sin suscripciones registra el error por cada aviso", async () => {
  const { deps, calls } = fakeDeps([item("a1"), item("a2")], [], {});
  assertEquals(await handleDispatch(deps), { sent: 0, failed: 2 });
  assertEquals(calls.sent, []);
  assertEquals(
    calls.logs.map((l) => l.error),
    ["no subscriptions", "no subscriptions"],
  );
});

Deno.test("sin avisos no consulta suscripciones", async () => {
  const { deps, calls } = fakeDeps([], [sub("e1")], {});
  assertEquals(await handleDispatch(deps), { sent: 0, failed: 0 });
  assertEquals(calls.subscriptionsCalled, false);
});
