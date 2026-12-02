import "@supabase/functions-js/edge-runtime.d.ts";
import webpush from "web-push";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const sendLater = async (subscription: webpush.PushSubscription) => {
  await new Promise((resolve) => setTimeout(resolve, 15000));
  try {
    const result = await webpush.sendNotification(
      subscription,
      JSON.stringify({ title: "Prueba", body: "Funciona" }),
    );
    console.log("push ok", result.statusCode);
  } catch (error) {
    console.error("push error", error);
  }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  const subscription = await req.json();
  EdgeRuntime.waitUntil(sendLater(subscription));
  return new Response(JSON.stringify({ scheduled: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
