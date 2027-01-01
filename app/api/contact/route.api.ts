import { NextResponse } from "next/server";
import { studio } from "@/data/studio";
import { asText, validate, type Enquiry } from "@/lib/enquiry";

/**
 * Sends the enquiry to the studio inbox through Resend.
 * Answers { ok: false, error: "not_configured" } until RESEND_API_KEY and CONTACT_FROM are set, so
 * the form never claims a message was sent when it was not.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "invalid" }, { status: 400 });

  // Hidden field that only bots fill in.
  if (body.website) return NextResponse.json({ ok: true });

  const text = (key: keyof Enquiry, max: number) => (typeof body[key] === "string" ? (body[key] as string).slice(0, max) : "");
  const enquiry: Enquiry = {
    name: text("name", 120).replace(/[\r\n]+/g, " "),
    email: text("email", 200),
    phone: text("phone", 40),
    subject: text("subject", 40),
    message: text("message", 4001),
  };
  const errors = validate(enquiry);
  if (Object.keys(errors).length) return NextResponse.json({ error: "invalid", errors }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) return NextResponse.json({ ok: false, error: "not_configured" });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [studio.email],
        reply_to: enquiry.email.trim(),
        subject: `Project enquiry: ${enquiry.subject} (${enquiry.name.trim()})`,
        text: asText(enquiry),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form delivery failed", error);
    return NextResponse.json({ error: "delivery" }, { status: 502 });
  }
}
