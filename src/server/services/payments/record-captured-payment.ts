import { getDb } from "@/lib/mongodb";
import { getRazorpay } from "@/lib/razorpay";
import {
  isEmailSendingEnabled,
  isLikelyValidEmail,
  sendTransactionalEmail,
} from "@/server/email/send-transactional";
import { formatMoneyPaise, paymentConfirmationHtml } from "@/server/email/templates";
import { getSiteSettings } from "@/lib/sanity/site-settings";
import type { Traveler } from "@/types/booking";

export type PaymentRecordSource = "client_verify" | "webhook";

type ResolvedOrder = {
  tripSlug: string;
  tripTitle: string;
  amountPaise: number;
  currency: string;
  personCount: number;
  bookingIntentId?: string;
  travelers?: Traveler[];
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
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
        personCount:
          typeof row.personCount === "number" && Number.isFinite(row.personCount) && row.personCount > 0
            ? Math.floor(row.personCount)
            : 1,
        bookingIntentId: row.bookingIntentId ? String(row.bookingIntentId) : undefined,
        travelers: Array.isArray(row.travelers) ? (row.travelers as Traveler[]) : [],
        customer:
          row.customer && typeof row.customer === "object"
            ? {
                fullName:
                  typeof row.customer.fullName === "string" ? String(row.customer.fullName) : undefined,
                email: typeof row.customer.email === "string" ? String(row.customer.email) : undefined,
                phone: typeof row.customer.phone === "string" ? String(row.customer.phone) : undefined,
              }
            : undefined,
      }
    : null;

  if (!resolved) {
    try {
      const rz = getRazorpay();
      const remote = await rz.orders.fetch(orderId);
      const slug = remote.notes?.tripSlug as string | undefined;
      const title = remote.notes?.tripTitle as string | undefined;
      const bookingIntentId = remote.notes?.bookingIntentId as string | undefined;
      const remotePersonCountRaw = remote.notes?.personCount as string | undefined;
      const remotePersonCountParsed = Number.parseInt(remotePersonCountRaw ?? "1", 10);
      const personCount =
        Number.isFinite(remotePersonCountParsed) && remotePersonCountParsed > 0
          ? Math.min(4, remotePersonCountParsed)
          : 1;
      const customerName = remote.notes?.customerName as string | undefined;
      const customerEmail = remote.notes?.customerEmail as string | undefined;
      const customerPhone = remote.notes?.customerPhone as string | undefined;
      if (!slug || remote.amount == null) {
        return { ok: false, error: "Order not found.", status: 404 };
      }
      resolved = {
        tripSlug: slug,
        tripTitle: title ?? slug,
        amountPaise: Number(remote.amount),
        currency: remote.currency ?? "INR",
        personCount,
        bookingIntentId,
        customer:
          customerName || customerEmail || customerPhone
            ? {
                fullName: customerName,
                email: customerEmail?.toLowerCase(),
                phone: customerPhone,
              }
            : undefined,
      };
    } catch {
      return { ok: false, error: "Order not found.", status: 404 };
    }
  }

  await db.collection("payments").insertOne({
    paymentId,
    orderId,
    bookingIntentId: resolved.bookingIntentId ?? null,
    personCount: resolved.personCount,
    travelers: resolved.travelers ?? [],
    customer: resolved.customer ?? null,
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
        personCount: resolved.personCount,
        bookingIntentId: resolved.bookingIntentId ?? null,
        ...(resolved.customer ? { customer: resolved.customer } : {}),
      },
    },
  );

  if (resolved.bookingIntentId) {
    await db.collection("booking_intents").updateOne(
      { bookingIntentId: resolved.bookingIntentId },
      {
        $set: {
          orderId,
          paymentId,
          status: "paid",
          holdStatus: "converted_to_paid",
          paidAt: new Date(),
          tripSlug: resolved.tripSlug,
          tripTitle: resolved.tripTitle,
          amountPaise: resolved.amountPaise,
          currency: resolved.currency,
          personCount: resolved.personCount,
          expiresAt: null,
          ...(resolved.customer ? { customer: resolved.customer } : {}),
        },
        $setOnInsert: {
          createdAt: new Date(),
          source: source === "webhook" ? "webhook_backfill" : "verify_backfill",
        },
      },
      { upsert: true },
    );
  }

  await db.collection("bookings").updateOne(
    { paymentId },
    {
      $set: {
        paymentId,
        orderId,
        bookingIntentId: resolved.bookingIntentId ?? null,
        tripSlug: resolved.tripSlug,
        tripTitle: resolved.tripTitle,
        amountPaise: resolved.amountPaise,
        currency: resolved.currency,
        personCount: resolved.personCount,
        travelers: resolved.travelers ?? [],
        status: "paid",
        source,
        ...(resolved.customer ? { customer: resolved.customer } : {}),
        updatedAt: new Date(),
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );

  console.log("[payments:record] inserted payment + marked order paid", {
    paymentId,
    orderId,
    tripSlug: resolved.tripSlug,
    source,
  });

  const customerEmail = resolved.customer?.email;
  if (customerEmail && isLikelyValidEmail(customerEmail) && isEmailSendingEnabled()) {
    const alreadySent = await db.collection("payments").findOne({
      paymentId,
      confirmationEmailSentAt: { $exists: true },
    });
    if (!alreadySent) {
      const settings = await getSiteSettings();
      const siteTitle = settings?.siteTitle ?? null;
      const replyTo = settings?.supportEmail ?? null;
      const amountLabel = formatMoneyPaise(resolved.amountPaise, resolved.currency);
      const html = paymentConfirmationHtml({
        fullName: resolved.customer?.fullName,
        tripTitle: resolved.tripTitle,
        amountLabel,
        siteTitle,
      });
      const result = await sendTransactionalEmail({
        to: customerEmail,
        subject: `Payment received — ${resolved.tripTitle}`,
        html,
        replyTo,
      });
      if (result.ok) {
        await db.collection("payments").updateOne(
          { paymentId },
          { $set: { confirmationEmailSentAt: new Date() } },
        );
      } else {
        console.error("[payments:record] confirmation email failed", {
          paymentId,
          error: result.error,
        });
      }
    }
  }

  return { ok: true };
}
