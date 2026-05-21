import nodemailer, { Transporter } from 'nodemailer';

let transporter: Transporter | null = null;
let warnedNoSmtp = false;

function getTransporter(): Transporter | null {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    if (!warnedNoSmtp) {
      // eslint-disable-next-line no-console
      console.warn('[mailer] SMTP not configured — emails will be logged to console only. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.');
      warnedNoSmtp = true;
    }
    return null;
  }
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export function appBaseUrl(): string {
  return (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

export async function sendMail(opts: { to: string; subject: string; text: string; html?: string }): Promise<void> {
  const t = getTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@saos.local';
  if (!t) {
    // eslint-disable-next-line no-console
    console.log('[mailer:dev]', JSON.stringify({ from, ...opts }, null, 2));
    return;
  }
  await t.sendMail({ from, to: opts.to, subject: opts.subject, text: opts.text, html: opts.html });
}

export function verificationEmail(name: string, link: string) {
  const text = `Hello ${name},\n\nPlease confirm your email address for SAOS (Sacco Audit OS) by opening this link:\n\n${link}\n\nThe link expires in 24 hours. If you did not request this, you can ignore this email.\n\n— SAOS`;
  const html = `<p>Hello ${escapeHtml(name)},</p><p>Please confirm your email address for <b>SAOS (Sacco Audit OS)</b> by clicking the link below:</p><p><a href="${link}">${link}</a></p><p>The link expires in 24 hours. If you did not request this, you can ignore this email.</p><p>— SAOS</p>`;
  return { subject: 'Confirm your SAOS account', text, html };
}

export function inviteEmail(name: string, role: string, link: string, inviterEmail: string) {
  const text = `Hello,\n\nYou have been invited to join SAOS (Sacco Audit OS) as ${role} by ${inviterEmail}.\n\nAccept the invitation and set up your account here:\n\n${link}\n\nThe invitation expires in 7 days.\n\n— SAOS`;
  const html = `<p>Hello,</p><p>You have been invited to join <b>SAOS (Sacco Audit OS)</b> as <b>${escapeHtml(role)}</b> by ${escapeHtml(inviterEmail)}.</p><p>Accept the invitation and set up your account here:</p><p><a href="${link}">${link}</a></p><p>The invitation expires in 7 days.</p><p>— SAOS</p>`;
  return { subject: `You are invited to SAOS (${role})`, text, html };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
