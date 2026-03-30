import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { recordCapturedPayment } from "@/server/services/payments/record-captured-payment";

export const runtime = "nodejs";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        status?: string;
      };
    };
  };
};

/**
 * Razorpay sends JSON body; signature = HMAC-SHA256(webhook secret, raw body).
 * Header: X-Razorpay-Signature
 * @see https://razorpay.com/docs/webhooks/
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[payments:webhook] RAZORPAY_WEBHOOK_SECRET missing — add it from Razorpay Dashboard → Webhooks");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) {
    console.warn("[payments:webhook] missing X-Razorpay-Signature header");
    return NextResponse.json({ error: "Missing X-Razorpay-Signature." }, { status: 400 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  console.log("[payments:webhook] incoming POST", { bytes: rawBody.length });

  const valid = Razorpay.validateWebhookSignature(rawBody, signature, webhookSecret);
  if (!valid) {
    console.warn("[payments:webhook] invalid webhook HMAC (check RAZORPAY_WEBHOOK_SECRET matches Dashboard)");
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let data: RazorpayWebhookPayload;
  try {
    data = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    console.warn("[payments:webhook] JSON parse failed");
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const event = data.event;
  console.log("[payments:webhook] event", event ?? "(none)");

  if (event === "payment.captured") {
    const entity = data.payload?.payment?.entity;
    const paymentId = entity?.id?.trim();
    const orderId = entity?.order_id?.trim();

    if (!paymentId || !orderId) {
      console.warn("[payments:webhook] payment.captured but missing payment id or order_id in payload");
      return NextResponse.json({ received: true, skipped: "missing payment or order id" });
    }

    console.log("[payments:webhook] payment.captured — recording…", { paymentId, orderId });

    const result = await recordCapturedPayment({
      paymentId,
      orderId,
      source: "webhook",
    });

    if (!result.ok) {
      console.error("[payments:webhook] record failed", result.error, { paymentId, orderId });
      return NextResponse.json({ received: true, warning: result.error });
    }

    if (result.duplicate) {
      console.log("[payments:webhook] already recorded (idempotent, often after /api/payments/verify)", {
        paymentId,
      });
    } else {
      console.log("[payments:webhook] success — payment saved (webhook path)", { paymentId, orderId });
    }

    return NextResponse.json({
      received: true,
      duplicate: result.duplicate === true,
    });
  }

  console.log("[payments:webhook] ignored (not payment.captured)");
  return NextResponse.json({ received: true, ignored: event ?? "unknown" });
}
