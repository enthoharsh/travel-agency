import { getDb } from "@/lib/mongodb";
import { getRazorpay } from "@/lib/razorpay";

export type PaymentRecordSource = "client_verify" | "webhook";

type ResolvedOrder = {
  tripSlug: string;
  tripTitle: string;
  amountPaise: number;
  currency: string;
};

export type RecordCapturedPaymentResult =
  | { ok: true; duplicate?: boolean }
  | { ok: false; error: string; status: number };

/**
 * Idempotent: inserts into `payments` and marks `payment_orders` paid when new.
 * Resolves trip info from Mongo `payment_orders` or Razorpay order fetch (notes).
 */
export async function recordCapturedPayment(params: {
  paymentId: string;
  orderId: string;
  source: PaymentRecordSource;
}): Promise<RecordCapturedPaymentResult> {
  const { paymentId, orderId, source } = params;

  const db = await getDb();

  const existing = await db.collection("payments").findOne({ paymentId });
  if (existing) {
    console.log("[payments:record] skip duplicate paymentId", { paymentId, source });
    return { ok: true, duplicate: true };
  }

  const row = await db.collection("payment_orders").findOne({ orderId });

  let resolved: ResolvedOrder | null = row
    ? {
        tripSlug: String(row.tripSlug),
        tripTitle: String(row.tripTitle),
        amountPaise: Number(row.amountPaise),
        currency: String(row.currency ?? "INR"),
      }
    : null;

  if (!resolved) {
    try {
      const rz = getRazorpay();
      const remote = await rz.orders.fetch(orderId);
      const slug = remote.notes?.tripSlug as string | undefined;
      const title = remote.notes?.tripTitle as string | undefined;
      if (!slug || remote.amount == null) {
        return { ok: false, error: "Order not found.", status: 404 };
      }
      resolved = {
        tripSlug: slug,
        tripTitle: title ?? slug,
        amountPaise: Number(remote.amount),
        currency: remote.currency ?? "INR",
      };
    } catch {
      return { ok: false, error: "Order not found.", status: 404 };
    }
  }

  await db.collection("payments").insertOne({
    paymentId,
    orderId,
    tripSlug: resolved.tripSlug,
    tripTitle: resolved.tripTitle,
    amountPaise: resolved.amountPaise,
    currency: resolved.currency,
    status: "captured",
    source,
    createdAt: new Date(),
  });

  await db.collection("payment_orders").updateOne(
    { orderId },
    {
      $set: {
        status: "paid",
        paymentId,
        paidAt: new Date(),
      },
    },
  );

  console.log("[payments:record] inserted payment + marked order paid", {
    paymentId,
    orderId,
    tripSlug: resolved.tripSlug,
    source,
  });

  return { ok: true };
}
