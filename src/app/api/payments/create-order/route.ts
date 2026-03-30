import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getRazorpay } from "@/lib/razorpay";
import { getTripBySlug } from "@/lib/sanity/trips";

type Body = {
  tripSlug?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const tripSlug = typeof body.tripSlug === "string" ? body.tripSlug.trim() : "";

    if (!tripSlug) {
      return NextResponse.json({ error: "tripSlug is required." }, { status: 400 });
    }

    const trip = await getTripBySlug(tripSlug);
    if (!trip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    if (trip.seatsLeft <= 0) {
      return NextResponse.json({ error: "This trip is sold out." }, { status: 400 });
    }

    const amountPaise = Math.round(trip.tokenAmount * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json({ error: "Invalid token amount for this trip." }, { status: 400 });
    }

    const db = await getDb();

    const razorpay = getRazorpay();
    const receipt = `tnp_${Date.now()}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        tripSlug: trip.slug,
        tripTitle: trip.title,
      },
    });

    await db.collection("payment_orders").insertOne({
      orderId: order.id,
      tripSlug: trip.slug,
      tripTitle: trip.title,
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
