import { budgets, topics } from "@/lib/contact-page";
import { done, emailTeam, fail, isEmail, readForm } from "@/lib/team-email";

/** Contact page enquiries: checks the form again on the server, then emails it to the team. */
export async function POST(request: Request) {
  const form = await readForm(request);
  if (form instanceof Response) return form;
  // accept bots quietly and send nothing
  if (form.bot) return done();

  const name = form.line("name", 120);
  const email = form.line("email", 200);
  const phone = form.line("phone", 40);
  const company = form.line("company", 200);
  const location = form.line("location", 200);
  const challenge = form.block("challenge", 4000);
  // only our own choices reach the email
  const asked = form.line("topics", 400).split("|");
  const wanted = topics.filter((t) => asked.includes(t));
  const budget = budgets.find((b) => b === form.line("budget", 40));

  const digits = phone.replace(/\D/g, "").length;
  if (!name || !isEmail(email) || digits < 7 || digits > 15) return fail(422, "invalid");

  return emailTeam("contact", {
    subject: `Website enquiry: ${company || name}`,
    replyTo: email,
    text: [
      "New enquiry from the contact page.",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone or WhatsApp: ${phone}`,
      `Company or website: ${company || "Not given"}`,
      `Based in: ${location || "Not given"}`,
      `Wants help with: ${wanted.join(", ") || "Not given"}`,
      `Monthly marketing budget: ${budget ?? "Not given"}`,
      "",
      "Main challenge:",
      challenge || "Not given",
      "",
      `Reply to this email to answer ${name} directly.`,
    ],
  });
}
