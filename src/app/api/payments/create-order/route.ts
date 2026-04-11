import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/mongodb";
import { getRazorpay } from "@/lib/razorpay";
import { getTripBySlug } from "@/lib/sanity/trips";
import { expireStaleBookingHolds } from "@/server/services/bookings/holds";
import type { Db } from "mongodb";
import type { Traveler } from "@/types/booking";

type TravelerInput = {
  name?: string;
  age?: number | string;
  gender?: string;
  notes?: string;
};

type Body = {
  tripSlug?: string;
  personCount?: number;
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
  travelers?: TravelerInput[];
};

const MAX_PERSONS_PER_TRIP = 4;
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

function validateTravelers(
  travelers: TravelerInput[] | undefined,
  personCount: number,
): { ok: true; travelers: Traveler[] } | { ok: false; error: string } {
  if (!Array.isArray(travelers) || travelers.length !== personCount) {
    return {
      ok: false,
      error: `Please provide details for all ${personCount} traveler(s).`,
    };
  }

  const result: Traveler[] = [];
  for (let i = 0; i < travelers.length; i++) {
    const t = travelers[i];
    const name = String(t.name ?? "").trim();
    const age = Number(t.age);
    const gender = String(t.gender ?? "").toLowerCase();

    if (!name || name.length < 2) {
      return { ok: false, error: `Traveler ${i + 1}: please enter a full name (at least 2 characters).` };
    }
    if (!Number.isInteger(age) || age < 1 || age > 100) {
      return { ok: false, error: `Traveler ${i + 1}: please enter a valid age (1–100).` };
    }
    if (!["male", "female", "other"].includes(gender)) {
      return { ok: false, error: `Traveler ${i + 1}: please select a gender.` };
    }

    result.push({
      name,
      age,
      gender: gender as Traveler["gender"],
      notes: String(t.notes ?? "").trim() || undefined,
    });
  }

  return { ok: true, travelers: result };
}

/**
 * Returns the total number of persons already booked or actively held
 * for a trip by the given email or phone.
 */
async function getAlreadyBookedPersons(
  db: Db,
  tripSlug: string,
  email: string,
  phone: string,
): Promise<number> {
  const now = new Date();

  const [capturedRow, holdRow] = await Promise.all([
    db
      .collection("payments")
      .aggregate<{ total: number }>([
        {
          $match: {
            status: "captured",
            tripSlug,
            $or: [{ "customer.email": email }, { "customer.phone": phone }],
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: { $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1] },
            },
          },
        },
      ])
      .next(),

    db
      .collection("booking_intents")
      .aggregate<{ total: number }>([
        {
          $match: {
            status: "initiated",
            holdStatus: "active",
            tripSlug,
            expiresAt: { $gt: now },
            $or: [{ "customer.email": email }, { "customer.phone": phone }],
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: { $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1] },
            },
          },
        },
      ])
      .next(),
  ]);

  return (capturedRow?.total ?? 0) + (holdRow?.total ?? 0);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const tripSlug = typeof body.tripSlug === "string" ? body.tripSlug.trim() : "";
    const personCount = Number.isFinite(body.personCount) ? Number(body.personCount) : 1;

    if (!tripSlug) {
      return NextResponse.json({ error: "tripSlug is required." }, { status: 400 });
    }
    if (!Number.isInteger(personCount) || personCount < 1 || personCount > MAX_PERSONS_PER_TRIP) {
      return NextResponse.json(
        { error: `personCount must be between 1 and ${MAX_PERSONS_PER_TRIP}.` },
        { status: 400 },
      );
    }

    const customerValidation = validateCustomer(body.customer);
    if (!customerValidation.ok) {
      return NextResponse.json({ error: customerValidation.error }, { status: 400 });
    }

    const travelersValidation = validateTravelers(body.travelers, personCount);
    if (!travelersValidation.ok) {
      return NextResponse.json({ error: travelersValidation.error }, { status: 400 });
    }

    const trip = await getTripBySlug(tripSlug);
    if (!trip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    const amountPaise = Math.round(trip.tokenAmount * personCount * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json({ error: "Invalid token amount for this trip." }, { status: 400 });
    }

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

    // Check if this customer has already reached the per-trip booking limit
    const alreadyBooked = await getAlreadyBookedPersons(
      db,
      tripSlug,
      customerValidation.email,
      customerValidation.phone,
    );

    if (alreadyBooked >= MAX_PERSONS_PER_TRIP) {
      return NextResponse.json(
        {
          error: `You have already booked the maximum ${MAX_PERSONS_PER_TRIP} persons for this trip.`,
        },
        { status: 400 },
      );
    }

    const remaining = MAX_PERSONS_PER_TRIP - alreadyBooked;
    if (personCount > remaining) {
      return NextResponse.json(
        {
          error: `You already have ${alreadyBooked} person(s) reserved for this trip. You can book at most ${remaining} more.`,
        },
        { status: 400 },
      );
    }

    const now = new Date();
    const razorpay = getRazorpay();
    const receipt = `ext_${Date.now()}`.slice(0, 40);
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
      travelers: travelersValidation.travelers,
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
      travelers: travelersValidation.travelers,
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
