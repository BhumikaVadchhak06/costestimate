
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const rateLimit = new Map<string, { count: number; resetAt: number }>();

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";

    const now = Date.now();
    const limit = rateLimit.get(ip);

    if (limit && now < limit.resetAt && limit.count >= 5) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    if (!limit || now >= limit.resetAt) {
      rateLimit.set(ip, {
        count: 1,
        resetAt: now + 60 * 60 * 1000,
      });
    } else {
      limit.count++;
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const company =
      typeof body.company === "string" ? body.company.trim() : "";

    if (
      name.length < 1 ||
      name.length > 120 ||
      email.length < 3 ||
      email.length > 320 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      company.length > 160
    ) {
      return NextResponse.json(
        { error: "Please provide valid lead details." },
        { status: 400 }
      );
    }

    // Save lead in Supabase
    const supabase = createServerSupabaseClient();

    const { error } = await supabase.from("leads").insert({
      name,
      email,
      company: company || null,
    });

    if (error) {
      console.error("Lead database error:", error.message);

      return NextResponse.json(
        { error: "Unable to save your details right now." },
        { status: 500 }
      );
    }

    // Send email notification using Resend
    const apiKey = process.env.RESEND_API_KEY;
    const contactEmail = process.env.CONTACT_EMAIL;

    if (apiKey && contactEmail) {
      try {
        const resend = new Resend(apiKey);

        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safeCompany = escapeHtml(company || "Not provided");

        const { error: emailError } = await resend.emails.send({
          from: "CostEstimate <onboarding@resend.dev>",
          to: [contactEmail],
          subject: "New CostEstimate Lead",
          html: `
            <h2>New Lead Received</h2>
            <p>A new person submitted the CostEstimate lead form.</p>
            <p><strong>Name:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Company:</strong> ${safeCompany}</p>
          `,
        });

        if (emailError) {
          console.error("Resend email error:", emailError.message);
        }
      } catch (emailError) {
        console.error("Email notification failed:", emailError);
      }
    } else {
      console.error(
        "RESEND_API_KEY or CONTACT_EMAIL is missing."
      );
    }

    // Lead is saved even if email delivery fails.
    return NextResponse.json(
      {
        success: true,
        message: "Your details were submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
