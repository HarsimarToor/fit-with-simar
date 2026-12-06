/**
 * Sends email through Resend's REST API (no SDK needed).
 *
 * Until you verify your own domain in Resend, emails can only go to the
 * address your Resend account uses. Sending to anyone else fails; we log it
 * and carry on, because clients still get Google's calendar invite.
 */

type Attachment = { filename: string; content: string /* base64 */ };

type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Attachment[];
  replyTo?: string;
};

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(email: Email) {
  if (!isEmailConfigured()) {
    console.warn(`[email] Not configured, skipped: "${email.subject}" to ${email.to}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      attachments: email.attachments,
      reply_to: email.replyTo,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend ${response.status}: ${await response.text()}`);
  }
}
