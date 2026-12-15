import { services } from "@/lib/content";
import { done, emailTeam, fail, isEmail, readForm } from "@/lib/team-email";

/** Free growth audit enquiries: checks the form again on the server, then emails it to the team. */
export async function POST(request: Request) {
  const form = await readForm(request);
  if (form instanceof Response) return form;
  // accept bots quietly and send nothing
  if (form.bot) return done();

  const name = form.line("name", 120);
  const email = form.line("email", 200);
  const phone = form.line("phone", 40);
  const company = form.line("company", 200);
  const service = form.line("service", 120);
  const notes = form.block("notes", 4000);

  const digits = phone.replace(/\D/g, "").length;
  const valid =
    name && company && isEmail(email) && digits >= 7 && digits <= 15 && services.some((s) => s.title === service);
  if (!valid) return fail(422, "invalid");

  return emailTeam("audit", {
    subject: `Growth audit request: ${company}`,
    replyTo: email,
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
    ],
  });
}
