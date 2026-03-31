import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/mongodb";
import { getRazorpay } from "@/lib/razorpay";
import { getTripBySlug } from "@/lib/sanity/trips";
import { expireStaleBookingHolds } from "@/server/services/bookings/holds";

type Body = {
  tripSlug?: string;
  personCount?: number;
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
};
const MAX_PERSONS_PER_PAYMENT = 4;
const SEAT_HOLD_MINUTES = 10;

function normalizePhone(input: string) {
  return input.replace(/[^\d+]/g, "");
}

function validateCustomer(customer: Body["customer"]) {
  const fullName = customer?.fullName?.trim() ?? "";
  const email = customer?.email?.trim().toLowerCase() ?? "";
  const phone = normalizePhone(customer?.phone?.trim() ?? "");

  if (!fullName || fullName.length < 2) {
    return { ok: false as const, error: "Please enter your full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: "Please enter a valid email address." };
  }
  if (!/^\+?\d{8,15}$/.test(phone)) {
    return { ok: false as const, error: "Please enter a valid phone number." };
  }

  return { ok: true as const, fullName, email, phone };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const tripSlug = typeof body.tripSlug === "string" ? body.tripSlug.trim() : "";
    const personCount = Number.isFinite(body.personCount) ? Number(body.personCount) : 1;

    if (!tripSlug) {
      return NextResponse.json({ error: "tripSlug is required." }, { status: 400 });
    }
    if (!Number.isInteger(personCount) || personCount < 1 || personCount > MAX_PERSONS_PER_PAYMENT) {
      return NextResponse.json(
        { error: `personCount must be between 1 and ${MAX_PERSONS_PER_PAYMENT}.` },
        { status: 400 },
      );
    }
    const customerValidation = validateCustomer(body.customer);
    if (!customerValidation.ok) {
      return NextResponse.json({ error: customerValidation.error }, { status: 400 });
    }

    const trip = await getTripBySlug(tripSlug);
    if (!trip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    const amountPaise = Math.round(trip.tokenAmount * personCount * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json({ error: "Invalid token amount for this trip." }, { status: 400 });
    }

    // IMPORTANT:
    // getTripBySlug() already returns effective seats after subtracting captured + active holds.
    // Do not subtract again here, otherwise availability is double-counted and falsely shows sold out.
    if (trip.seatsLeft <= 0) {
      return NextResponse.json(
        { error: "This trip is sold out (or temporarily fully reserved)." },
        { status: 400 },
      );
    }
    if (personCount > trip.seatsLeft) {
      return NextResponse.json(
        { error: `Only ${trip.seatsLeft} seat(s) are currently available.` },
        { status: 400 },
      );
    }

    const db = await getDb();
    await expireStaleBookingHolds();
    const now = new Date();

    const razorpay = getRazorpay();
    const receipt = `tnp_${Date.now()}`.slice(0, 40);
    const bookingIntentId = randomUUID();

    const expiresAt = new Date(now.getTime() + SEAT_HOLD_MINUTES * 60_000);
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        tripSlug: trip.slug,
        tripTitle: trip.title,
        personCount: String(personCount),
        bookingIntentId,
        customerName: customerValidation.fullName,
        customerEmail: customerValidation.email,
        customerPhone: customerValidation.phone,
      },
    });

    await db.collection("booking_intents").insertOne({
      bookingIntentId,
      orderId: order.id,
      tripSlug: trip.slug,
      tripTitle: trip.title,
      amountPaise: Number(order.amount),
      currency: order.currency ?? "INR",
      personCount,
      customer: {
        fullName: customerValidation.fullName,
        email: customerValidation.email,
        phone: customerValidation.phone,
      },
      status: "initiated",
      holdStatus: "active",
      expiresAt,
      source: "website_checkout",
      createdAt: new Date(),
    });

    await db.collection("payment_orders").insertOne({
      orderId: order.id,
      bookingIntentId,
      tripSlug: trip.slug,
      tripTitle: trip.title,
      customer: {
        fullName: customerValidation.fullName,
        email: customerValidation.email,
        phone: customerValidation.phone,
      },
      personCount,
      amountPaise: Number(order.amount),
      currency: order.currency ?? "INR",
      status: "created",
      createdAt: new Date(),
    });

    return NextResponse.json({
      orderId: order.id,
      amount: Number(order.amount),
      currency: order.currency ?? "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
      tripTitle: trip.title,
      personCount,
      bookingIntentId,
    });
  } catch (error) {
    console.error("create-order error", error);
    if (error instanceof Error && error.message.includes("Missing RAZORPAY")) {
      return NextResponse.json(
        { error: "Payments are not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." },
        { status: 503 },
      );
    }
    if (error instanceof Error && error.message.includes("MONGODB_URI")) {
      return NextResponse.json(
        { error: "Database not configured. Add MONGODB_URI to process payments." },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: "Failed to create payment order." }, { status: 500 });
  }
}
