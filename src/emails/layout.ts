import { escapeHtml } from "@/lib/utils";

/**
 * Shared look for every email: simple HTML with inline styles, because email
 * apps (Gmail, Outlook) ignore most CSS files and modern layout.
 */
export function emailLayout({
  heading,
  paragraphs,
  button,
  footer,
}: {
  heading: string;
  paragraphs: string[]; // plain text; escaped here
  button?: { label: string; url: string };
  footer?: string;
}) {
  const body = paragraphs
    .map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.5;color:#2b2f36">${escapeHtml(p)}</p>`)
    .join("");

  const cta = button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(button.url)}" style="display:inline-block;background:#0e1013;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:999px">${escapeHtml(button.label)}</a></p>`
    : "";

  return `<!doctype html><html><body style="margin:0;background:#f2f3ef;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px">
<tr><td>
<p style="margin:0 0 20px;font-weight:800;font-size:18px;color:#0e1013">Fit with <span style="background:#c8f23d;color:#1a2300;padding:0 6px;border-radius:4px">Simar</span></p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.2;color:#0e1013">${escapeHtml(heading)}</h1>
${body}${cta}
<p style="margin:24px 0 0;font-size:13px;color:#5a606a">${escapeHtml(footer ?? "Fit with Simar · Online 1-on-1 coaching")}</p>
</td></tr></table></td></tr></table></body></html>`;
}
