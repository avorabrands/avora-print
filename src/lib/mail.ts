import "server-only";
import nodemailer from "nodemailer";
import { SITE_URL } from "./format";

/**
 * Transactional email via SMTP (e.g. Hostinger mail). Configure SMTP_HOST, SMTP_PORT,
 * SMTP_USER, SMTP_PASS, MAIL_FROM and NOTIFY_EMAIL. Without SMTP settings, emails are
 * logged to the server console so flows still complete in development.
 */
/** True when emails actually reach people: SMTP is configured, or this is local development (emails go to the console). */
export const canSendEmail = () => !!process.env.SMTP_HOST || process.env.NODE_ENV !== "production";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: Number(process.env.SMTP_PORT ?? 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function layout(title: string, lines: string[], cta?: { label: string; href: string }) {
  return `<!doctype html><html><body style="margin:0;background:#F7F7F5;font-family:Inter,Arial,sans-serif;color:#171717">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #EAEAEA;border-radius:14px;padding:32px">
<tr><td><img src="${SITE_URL}/images/logo-avora-prints-email.png" width="200" height="40" alt="Avora Prints" style="display:block;border:0;height:40px;width:200px"></td></tr>
<tr><td style="padding-top:20px;font-size:20px;font-weight:700">${esc(title)}</td></tr>
${lines.map((l) => `<tr><td style="padding-top:12px;font-size:15px;line-height:1.6;color:#444">${esc(l)}</td></tr>`).join("")}
${cta ? `<tr><td style="padding-top:24px"><a href="${cta.href}" style="background:#0B68AB;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">${esc(cta.label)}</a></td></tr>` : ""}
<tr><td style="padding-top:28px;font-size:12px;color:#888">Avora Print · A division of Avora Brands</td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendMail(to: string, subject: string, title: string, lines: string[], cta?: { label: string; href: string }) {
  const html = layout(title, lines, cta);
  const t = getTransport();
  if (!t) {
    console.info(`[mail:dev] to=${to} subject="${subject}"\n  ${lines.join("\n  ")}${cta ? `\n  ${cta.label}: ${cta.href}` : ""}`);
    return;
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM ?? process.env.SMTP_USER, to, subject, html, text: [title, ...lines, cta?.href ?? ""].join("\n\n") });
  } catch (e) {
    console.error("[mail] failed", e);
  }
}

export async function notifyTeam(subject: string, lines: string[], href?: string) {
  const to = process.env.NOTIFY_EMAIL;
  if (!to) {
    console.info(`[notify:dev] ${subject}\n  ${lines.join("\n  ")}`);
    return;
  }
  await sendMail(to, subject, subject, lines, href ? { label: "Open in admin", href } : undefined);
}
