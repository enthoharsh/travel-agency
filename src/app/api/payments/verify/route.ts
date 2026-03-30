import { NextResponse } from "next/server";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/verify-signature";
import { recordCapturedPayment } from "@/server/services/payments/record-captured-payment";

type Body = {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
};

export async function POST(request: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    console.error("[payments:verify] RAZORPAY_KEY_SECRET missing");
    return NextResponse.json({ error: "Server misconfigured." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as Body;
    const orderId = body.razorpay_order_id?.trim();
    const paymentId = body.razorpay_payment_id?.trim();
    const signature = body.razorpay_signature?.trim();

    console.log("[payments:verify] request", { orderId, paymentId, hasSignature: Boolean(signature) });

    if (!orderId || !paymentId || !signature) {
      console.warn("[payments:verify] missing fields");
      return NextResponse.json(
        { error: "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required." },
        { status: 400 },
      );
    }

    if (!verifyRazorpayPaymentSignature(orderId, paymentId, signature, keySecret)) {
      console.warn("[payments:verify] invalid HMAC signature (order_id|payment_id)");
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    console.log("[payments:verify] signature OK, recording payment…");

    const result = await recordCapturedPayment({
      paymentId,
      orderId,
      source: "client_verify",
    });

    if (!result.ok) {
      console.error("[payments:verify] record failed", result.error, result.status);
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    if (result.duplicate) {
      console.log("[payments:verify] already recorded (idempotent)", { paymentId });
    } else {
      console.log("[payments:verify] success — payment saved (client verify path)", { paymentId, orderId });
    }

    return NextResponse.json({ ok: true, duplicate: result.duplicate });
  } catch (error) {
    console.error("[payments:verify] error", error);
    if (error instanceof Error && error.message.includes("MONGODB_URI")) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to verify payment." }, { status: 500 });
  }
}
