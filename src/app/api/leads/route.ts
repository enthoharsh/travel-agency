import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

type LeadPayload = {
  fullName?: string;
  email?: string;
  phone?: string;
  tripSlug?: string;
  message?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LeadPayload;

    if (!body.fullName || !body.email || !body.phone) {
      return NextResponse.json(
        { error: "fullName, email, and phone are required." },
        { status: 400 },
      );
    }

    const db = await getDb();
    await db.collection("leads").insertOne({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      tripSlug: body.tripSlug ?? null,
      message: body.message ?? "",
      source: "website",
      status: "new",
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Lead capture error", error);
    return NextResponse.json({ error: "Failed to save lead." }, { status: 500 });
  }
}
