import { services } from "@/lib/content";

/**
 * Free growth audit enquiries: checks the form again on the server, then emails
 * it to the team through Resend (a plain HTTP call, no package needed).
 *
 * Settings (Vercel > Project > Environment Variables):
 *   AUDIT_TO_EMAIL    where enquiries go; several addresses separated by commas
 *   RESEND_API_KEY    key from resend.com
 *   AUDIT_FROM_EMAIL  optional sender, once the domain is verified in Resend
 *
 * Anything other than a confirmed send answers with an error, so the form never
 * tells a visitor their details arrived when they did not.
 */
const DEFAULT_FROM = "Pref Digi Hub website <onboarding@resend.dev>";
const MAX_BODY = 20_000;

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, "too_large");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fail(400, "invalid");
    data = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "invalid");
  }

  /** single-line value, trimmed and capped */
  const line = (key: string, max: number) =>
    typeof data[key] === "string" ? data[key].replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "";

  // hidden from people, filled in by bots: accept quietly and send nothing
  if (line("website_url", 200)) return Response.json({ ok: true });

  const name = line("name", 120);
  const email = line("email", 200);
  const phone = line("phone", 40);
  const company = line("company", 200);
  const service = line("service", 120);
  const notes = typeof data.notes === "string" ? data.notes.trim().slice(0, 4000) : "";

  const digits = phone.replace(/\D/g, "").length;
  const valid =
    name &&
    company &&
    /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) &&
    digits >= 7 &&
    digits <= 15 &&
    services.some((s) => s.title === service);
  if (!valid) return fail(422, "invalid");

  const to = (process.env.AUDIT_TO_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const key = process.env.RESEND_API_KEY;
  if (!to.length || !key) {
    console.error("audit form: AUDIT_TO_EMAIL or RESEND_API_KEY is not set, enquiry not sent");
    return fail(503, "not_configured");
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.AUDIT_FROM_EMAIL || DEFAULT_FROM,
        to,
        reply_to: email,
        subject: `Growth audit request: ${company}`,
        text: [
          "New free growth audit request from the website.",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Company or website: ${company}`,
          `Looking for: ${service}`,
          "",
          "Notes:",
          notes || "None",
          "",
          `Reply to this email to answer ${name} directly.`,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("audit form: email service answered", res.status);
      return fail(502, "send_failed");
    }
  } catch (e) {
    console.error("audit form: could not reach the email service", e instanceof Error ? e.name : "");
    return fail(502, "send_failed");
  }
  return Response.json({ ok: true });
}
