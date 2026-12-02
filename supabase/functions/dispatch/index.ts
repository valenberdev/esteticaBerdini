import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "@supabase/supabase-js";
import { handleDispatch } from "./handler.ts";
import type { DispatchItem } from "./payloads.ts";
import { sendPush } from "./webpush.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const isAuthorized = (req: Request) => {
  const secret = Deno.env.get("DISPATCH_SECRET");
  return (
    Boolean(secret) && req.headers.get("Authorization") === `Bearer ${secret}`
  );
};

Deno.serve(async (req) => {
  if (!isAuthorized(req)) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const result = await handleDispatch({
      claim: async () => {
        const { data, error } = await supabase.rpc("dispatch_claim");
        if (error) throw error;
        return (data as { items: DispatchItem[] }).items;
      },
      subscriptions: async () => {
        const { data, error } = await supabase
          .from("push_subscriptions")
          .select("endpoint, p256dh, auth");
        if (error) throw error;
        return data;
      },
      send: sendPush,
      deleteSub: async (endpoint) => {
        const { error } = await supabase
          .from("push_subscriptions")
          .delete()
          .eq("endpoint", endpoint);
        if (error) throw error;
      },
      log: async (entry) => {
        const { error } = await supabase.from("notification_log").insert({
          kind: entry.kind,
          appointment_id: entry.appointmentId,
          ok: entry.ok,
          error: entry.error ?? null,
        });
        if (error) throw error;
      },
    });
    return Response.json(result);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : JSON.stringify(error);
    return new Response(`Dispatch failed: ${message}`, { status: 500 });
  }
});
