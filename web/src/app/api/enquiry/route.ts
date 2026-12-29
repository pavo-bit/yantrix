import { NextRequest, NextResponse } from "next/server";
import { validateEnquiryPayload } from "@/features/enquiry/schema";
import { siteConfig } from "@/content/site";
import { getBackendApiUrl } from "@/lib/env";

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Honeypot check: silently accept to avoid tipping off bots
  if (
    rawBody &&
    typeof rawBody === "object" &&
    typeof (rawBody as Record<string, unknown>).website === "string" &&
    ((rawBody as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const { data, fieldErrors } = validateEnquiryPayload(rawBody);
  if (fieldErrors || !data) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const backendUrl = getBackendApiUrl();
  const forwardedFor = req.headers.get("x-forwarded-for");

  try {
    const storeRes = await fetch(`${backendUrl}/api/v1/inquiries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        notes: data.notes,
        budget: data.budget,
        services: data.service,
        timeline: data.timeline,
      }),
    });

    const responseData = await storeRes.json().catch(() => ({}));

    if (!storeRes.ok) {
      return NextResponse.json(
        {
          error:
            responseData.error ||
            "Unable to save your enquiry right now. Your details were kept—please try again.",
        },
        { status: storeRes.status >= 400 ? storeRes.status : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        id: responseData.id,
        notificationStatus: responseData.notificationStatus,
        replyTime: siteConfig.replyTime,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry persistence unreachable:", err);
    return NextResponse.json(
      {
        error:
          "Enquiry service is temporarily unreachable. Your details were kept—please try again or use WhatsApp.",
      },
      { status: 503 }
    );
  }
}
