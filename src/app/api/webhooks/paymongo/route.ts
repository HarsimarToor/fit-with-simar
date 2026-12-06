import { verifyWebhookSignature, type PaymongoEvent } from "@/lib/paymongo";
import { handlePaymongoEvent } from "@/server/services/payment.service";

/**
 * PayMongo calls this URL when something happens to a payment.
 * Register it in PayMongo → Developers → Webhooks as
 *   https://<your-site>/api/webhooks/paymongo  (event: checkout_session.payment.paid)
 * and put the webhook's secret in PAYMONGO_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  // The signature is computed over the exact raw text, so read it before parsing.
  const rawBody = await request.text();

  if (!verifyWebhookSignature(rawBody, request.headers.get("paymongo-signature"))) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const result = await handlePaymongoEvent(JSON.parse(rawBody) as PaymongoEvent);
    return Response.json(result);
  } catch (error) {
    console.error("[webhook] PayMongo event failed", error);
    // 500 tells PayMongo to retry later.
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }
}
