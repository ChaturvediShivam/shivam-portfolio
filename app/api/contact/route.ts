import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createServiceClient } from "@/lib/supabase/service";
import { hasPriorInquiry, isIpRateLimited, isRateLimited, recordIpAttempt } from "@/lib/rateLimit";
import { logActivity } from "@/lib/inquiries";

// Environment configuration
const TURNSTILE_SECRET = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || "portfolio@shivamchaturvedi.com";
const CONTACT_RECIPIENT = process.env.CONTACT_RECIPIENT_EMAIL;
const SUPABASE_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
);

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

interface ContactPayload {
  name: string;
  email: string;
  organization?: string;
  message: string;
  token: string;
}

/** The form's fields add up to well under 6 KB; this only stops oversized bodies early. */
const MAX_BODY_BYTES = 32 * 1024;
/** Outbound calls must not hold the function open if a provider hangs. */
const EXTERNAL_TIMEOUT_MS = 8_000;

/**
 * Resend's SDK takes no abort signal, so the call is raced against a timer.
 * A timeout is reported the same way as a provider error: the inquiry is already
 * stored, so the visitor is told delivery failed and the lead is not lost.
 */
async function sendWithTimeout(
  send: () => Promise<{ error: unknown }>,
): Promise<{ error: unknown }> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      send(),
      new Promise<{ error: unknown }>((resolve) => {
        timer = setTimeout(() => resolve({ error: { message: "timed out" } }), EXTERNAL_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function visitorAddress(request: NextRequest): string | null {
  const forwarded = request.headers?.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers?.get("x-real-ip") || null;
}

function sanitize(input: unknown, maxLength = 4000): string {
  if (typeof input !== "string") return "";
  return input.trim().slice(0, maxLength);
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  if (!TURNSTILE_SECRET) return false;

  try {
    const body = new URLSearchParams({ secret: TURNSTILE_SECRET, response: token });
    if (ip) body.set("remoteip", ip);
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(EXTERNAL_TIMEOUT_MS),
    });

    if (!response.ok) return false;
    const data = await response.json();
    return data.success === true;
  } catch (err) {
    console.error("Turnstile verification error:", err);
    return false;
  }
}

async function sendNotificationEmail(params: {
  name: string;
  email: string;
  organization: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!resend || !CONTACT_RECIPIENT) {
    const missing = [
      !RESEND_API_KEY && "RESEND_API_KEY",
      !CONTACT_RECIPIENT && "CONTACT_RECIPIENT_EMAIL",
    ]
      .filter(Boolean)
      .join(" and ");
    console.error(`[CONTACT FORM] Notification not sent — ${missing} is not configured.`);

    // Unconfigured email used to return ok, which made the visitor's "Inquiry
    // sent — I will respond within 24 hours" a lie: nobody was notified. The
    // inquiry is still stored (that happened before this call), so nothing is
    // lost, but the visitor is now told the truth and can follow up another
    // way. Development keeps the permissive path so the form stays usable
    // without a Resend account.
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "Failed to deliver the message. Please try again later." };
    }
    return { ok: true };
  }

  const { name, email, organization, message } = params;
  const subject = `New inquiry from ${name}`;
  const textBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    organization ? `Organization: ${organization}` : "",
    "",
    "Message:",
    message,
  ].join("\n");
  const htmlBody = `
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    ${organization ? `<p><strong>Organization:</strong> ${escapeHtml(organization)}</p>` : ""}
    <hr />
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>
  `;

  const { error } = await sendWithTimeout(() => resend.emails.send({
    from: FROM_EMAIL,
    to: CONTACT_RECIPIENT as string,
    replyTo: email,
    subject,
    text: textBody,
    html: htmlBody,
  }));

  if (error) {
    console.error("Resend error (notification):", error);
    return { ok: false, error: "Failed to deliver the message. Please try again later." };
  }
  return { ok: true };
}

async function sendAcknowledgementEmail(params: { name: string; email: string }): Promise<void> {
  if (!resend) {
    console.warn("[CONTACT FORM] Acknowledgement not sent — RESEND_API_KEY is not configured.");
    return;
  }

  const { name, email } = params;
  const { error } = await sendWithTimeout(() => resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Your inquiry has been received",
    text: `Hi ${name},\n\nThank you. Your inquiry has been received. I will respond within 24 hours.\n\n— Shivam Chaturvedi`,
    html: `
      <p>Hi ${escapeHtml(name)},</p>
      <p>Thank you. Your inquiry has been received. I will respond within 24 hours.</p>
      <p>— Shivam Chaturvedi</p>
    `,
  }));

  // The visitor's own confirmation is a courtesy, not a delivery guarantee —
  // its failure shouldn't fail the whole submission, since the inquiry is
  // already stored and the owner notification (checked separately) already
  // succeeded or was reported.
  if (error) {
    console.error("Resend error (acknowledgement):", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers?.get("content-length")) > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Message is too large." }, { status: 413 });
    }

    let parsed: unknown;
    try {
      parsed = await request.json();
    } catch {
      return NextResponse.json({ error: "Body must be JSON." }, { status: 400 });
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Body must be a JSON object." }, { status: 400 });
    }
    const body = parsed as Partial<ContactPayload>;

    const name = sanitize(body.name, 200);
    const email = sanitize(body.email, 320).toLowerCase();
    const organization = sanitize(body.organization, 200);
    const message = sanitize(body.message, 4000);
    const token = sanitize(body.token, 1000);

    // Basic validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Turnstile is the only thing between an anonymous script and the owner's
    // inbox plus an outbound email to any address. In production a missing
    // secret therefore refuses the request instead of waving it through; local
    // development keeps the permissive path so the form works without Cloudflare.
    const ip = visitorAddress(request);
    if (TURNSTILE_SECRET) {
      if (!token) {
        return NextResponse.json(
          { error: "Security verification is required." },
          { status: 400 }
        );
      }

      const isHuman = await verifyTurnstile(token, ip);
      if (!isHuman) {
        return NextResponse.json(
          { error: "Security verification failed. Please try again." },
          { status: 403 }
        );
      }
    } else if (process.env.NODE_ENV === "production") {
      console.error("[CONTACT FORM] CLOUDFLARE_TURNSTILE_SECRET_KEY is not set; refusing in production.");
      return NextResponse.json(
        { error: "The contact form is temporarily unavailable." },
        { status: 503 }
      );
    } else {
      console.warn("CLOUDFLARE_TURNSTILE_SECRET_KEY is not set; skipping Turnstile verification.");
    }

    let inquiryId: string | null = null;
    // The acknowledgement goes to whatever address the form names, so it is sent
    // only for the first message from that address, not on every submission.
    let isFirstFromAddress = true;

    if (SUPABASE_CONFIGURED) {
      const supabase = createServiceClient();

      // Per-address limit first: the per-email one below is bypassed by changing
      // the email. Counted per attempt, not per success, so retrying cannot
      // widen it. Fails open — a lead is worth more than a perfect limiter.
      if (await isIpRateLimited(supabase, ip)) {
        return NextResponse.json(
          { error: "Too many inquiries from this network recently. Please try again later." },
          { status: 429 }
        );
      }
      await recordIpAttempt(supabase, ip);

      if (await isRateLimited(supabase, email)) {
        return NextResponse.json(
          { error: "Too many inquiries from this email recently. Please try again later." },
          { status: 429 }
        );
      }

      isFirstFromAddress = !(await hasPriorInquiry(supabase, email));

      const { data, error } = await supabase
        .from("inquiries")
        .insert({
          name,
          email,
          organization: organization || null,
          message,
          status: "New",
          lead_source: "Website",
        })
        .select("id")
        .single();

      if (error) {
        console.error("Supabase insert error:", error);
        return NextResponse.json(
          { error: "Something went wrong. Please try again later." },
          { status: 500 }
        );
      }

      inquiryId = data.id;
      await logActivity(supabase, inquiryId, "created");
    } else {
      console.warn(
        "[CONTACT FORM] Not stored — NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are missing from .env.local."
      );
    }

    const notification = await sendNotificationEmail({ name, email, organization, message });
    if (!notification.ok) {
      return NextResponse.json({ error: notification.error }, { status: 500 });
    }

    if (isFirstFromAddress) await sendAcknowledgementEmail({ name, email });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again later." },
      { status: 500 }
    );
  }
}
