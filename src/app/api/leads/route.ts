import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/sanity/site-settings";
import {
  isEmailSendingEnabled,
  isLikelyValidEmail,
  sendTransactionalEmail,
} from "@/server/email/send-transactional";
import { enquiryAutoReplyHtml } from "@/server/email/templates";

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

    const fullName = body.fullName;
    const email = body.email;
    const phone = body.phone;

    const db = await getDb();
    await db.collection("leads").insertOne({
      fullName,
      email,
      phone,
      tripSlug: body.tripSlug ?? null,
      message: body.message ?? "",
      source: "website",
      status: "new",
      createdAt: new Date(),
    });

    void (async () => {
      try {
        if (!isLikelyValidEmail(email) || !isEmailSendingEnabled()) return;
        const settings = await getSiteSettings();
        const html = enquiryAutoReplyHtml({
          fullName,
          siteTitle: settings?.siteTitle ?? null,
        });
        const result = await sendTransactionalEmail({
          to: email,
          subject: "We received your enquiry",
          html,
          replyTo: settings?.supportEmail ?? null,
        });
        if (!result.ok) {
          console.error("[leads] enquiry auto-reply failed", result.error);
        }
      } catch (e) {
        console.error("[leads] enquiry auto-reply failed", e);
      }
    })();

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Lead capture error", error);
    return NextResponse.json({ error: "Failed to save lead." }, { status: 500 });
  }
}
