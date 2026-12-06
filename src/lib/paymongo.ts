import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * PayMongo: hosted checkout + webhook verification.
 *
 * Payments switch on automatically once PAYMONGO_SECRET_KEY is set.
 * Until then, bookings stay "held" and the client is asked to message you.
 *
 * Docs: https://developers.paymongo.com
 */

const API = "https://api.paymongo.com/v1";

export function paymentsEnabled() {
  return Boolean(process.env.PAYMONGO_SECRET_KEY);
}

function authHeader() {
  // PayMongo uses HTTP Basic auth: the secret key as the username, no password.
  return `Basic ${Buffer.from(`${process.env.PAYMONGO_SECRET_KEY}:`).toString("base64")}`;
}

/** Which methods the checkout page offers. Override with PAYMONGO_METHODS="gcash,card". */
function methods() {
  return (process.env.PAYMONGO_METHODS || "gcash,paymaya,card,qrph")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
}

export async function createCheckoutSession(input: {
  bookingId: string;
  amountPhp: number;
  itemName: string;
  description: string;
  customer: { name: string; email: string; phone: string };
  successUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; checkoutUrl: string }> {
  const response = await fetch(`${API}/checkout_sessions`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({
      data: {
        attributes: {
          line_items: [
            {
              name: input.itemName,
              description: input.description,
              amount: input.amountPhp * 100, // PayMongo counts in centavos
              currency: "PHP",
              quantity: 1,
            },
          ],
          payment_method_types: methods(),
          description: input.description,
          reference_number: input.bookingId,
          metadata: { booking_id: input.bookingId },
          billing: { name: input.customer.name, email: input.customer.email, phone: input.customer.phone },
          send_email_receipt: true,
          show_description: true,
          show_line_items: true,
          success_url: input.successUrl,
          cancel_url: input.cancelUrl,
        },
      },
    }),
  });

  const body = (await response.json()) as {
    data?: { id: string; attributes: { checkout_url: string } };
    errors?: { detail: string }[];
  };
  if (!response.ok || !body.data) {
    throw new Error(`PayMongo ${response.status}: ${body.errors?.map((e) => e.detail).join("; ")}`);
  }
  return { id: body.data.id, checkoutUrl: body.data.attributes.checkout_url };
}

/**
 * Checks a webhook really came from PayMongo.
 * Header: "Paymongo-Signature: t=<timestamp>,te=<test sig>,li=<live sig>"
 * Signature = HMAC-SHA256(webhook secret, "<timestamp>.<raw body>") in hex.
 */
export function verifyWebhookSignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.PAYMONGO_WEBHOOK_SECRET;
  if (!secret || !header) return false;

  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const [key, ...value] = part.split("=");
      return [key.trim(), value.join("=").trim()];
    }),
  ) as Record<string, string>;

  if (!parts.t) return false;
  const expected = createHmac("sha256", secret).update(`${parts.t}.${rawBody}`).digest("hex");

  return [parts.te, parts.li].some((candidate) => {
    if (!candidate || candidate.length !== expected.length) return false;
    return timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
  });
}

/** The parts of a PayMongo webhook event we use. */
export type PaymongoEvent = {
  data: {
    id: string; // event id
    attributes: {
      type: string; // "checkout_session.payment.paid"
      livemode: boolean;
      data: {
        id: string; // checkout session id
        attributes: {
          metadata?: { booking_id?: string };
          payment_method_used?: string;
          payments?: {
            id: string;
            attributes: {
              amount: number;
              fee?: number;
              paid_at?: number; // unix seconds
              source?: { type?: string };
            };
          }[];
        };
      };
    };
  };
};
