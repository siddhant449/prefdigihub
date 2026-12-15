import { done, emailTeam, fail, isEmail, readForm } from "@/lib/team-email";

/** Footer newsletter sign-ups: emails the team the address to add to their campaigns. */
export async function POST(request: Request) {
  const form = await readForm(request);
  if (form instanceof Response) return form;
  if (form.bot) return done();

  const email = form.line("email", 200);
  if (!isEmail(email)) return fail(422, "invalid");

  return emailTeam("newsletter", {
    subject: `New newsletter subscriber: ${email}`,
    replyTo: email,
    text: [
      "Someone subscribed to you from the website.",
      "",
      `Email: ${email}`,
      "",
      "Please add them to your marketing campaign, normal email campaigns or mail flows.",
    ],
  });
}
