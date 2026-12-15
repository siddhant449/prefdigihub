/**
 * Server side of the website's forms: reads a small JSON body and emails the
 * team through Resend (a plain HTTP call, no package needed).
 *
 * Settings (Vercel > Project > Environment Variables):
 *   AUDIT_TO_EMAIL    where form emails go; several addresses separated by commas
 *   RESEND_API_KEY    key from resend.com
 *   AUDIT_FROM_EMAIL  optional sender, once the domain is verified in Resend
 *
 * Anything other than a confirmed send answers with an error, so a form never
 * tells a visitor their details arrived when they did not.
 */
const DEFAULT_FROM = "Pref Digi Hub website <onboarding@resend.dev>";
const MAX_BODY = 20_000;

export const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });
export const done = () => Response.json({ ok: true });

export const isEmail = (v: string) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(v);

export type Form = {
  /** single-line value, trimmed and capped */
  line: (key: string, max: number) => string;
  /** value that may keep its line breaks */
  block: (key: string, max: number) => string;
  /** the hidden field was filled in, which only bots do */
  bot: boolean;
};

/** The posted fields, or the error answer to return when the body is unusable. */
export async function readForm(request: Request): Promise<Form | Response> {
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
  const block = (key: string, max: number) => {
    const v = data[key];
    return typeof v === "string" ? v.trim().slice(0, max) : "";
  };
  const line = (key: string, max: number) => block(key, max).replace(/[\r\n\t]+/g, " ");
  return { line, block, bot: line("website_url", 200) !== "" };
}

/** Emails the team. `replyTo` is the visitor, so answering goes straight to them. */
export async function emailTeam(form: string, mail: { subject: string; text: string[]; replyTo: string }) {
  const to = (process.env.AUDIT_TO_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const key = process.env.RESEND_API_KEY;
  if (!to.length || !key) {
    console.error(`${form} form: AUDIT_TO_EMAIL or RESEND_API_KEY is not set, nothing sent`);
    return fail(503, "not_configured");
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.AUDIT_FROM_EMAIL || DEFAULT_FROM,
        to,
        reply_to: mail.replyTo,
        subject: mail.subject,
        text: mail.text.join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`${form} form: email service answered`, res.status);
      return fail(502, "send_failed");
    }
  } catch (e) {
    console.error(`${form} form: could not reach the email service`, e instanceof Error ? e.name : "");
    return fail(502, "send_failed");
  }
  return done();
}
