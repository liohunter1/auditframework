import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { sendMail, passwordResetEmail, appBaseUrl } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(req: NextRequest) {
  let email = '';
  try {
    const body = await req.json();
    email = (body?.email || '').toString().trim().toLowerCase();
  } catch {
    return NextResponse.json({ ok: true }); // do not leak parse errors
  }
  if (!email) return NextResponse.json({ ok: true });

  // Lookup user; respond identically whether or not they exist (to avoid email enumeration).
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && user.active) {
    // Invalidate any outstanding tokens for the user.
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    const token = crypto.randomBytes(32).toString('base64url');
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
      },
    });
    const link = `${appBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      const { subject, text, html } = passwordResetEmail(user.name, link);
      await sendMail({ to: user.email, subject, text, html });
    } catch (err) {
      console.error('[forgot-password] failed to send email:', err);
    }
  }

  return NextResponse.json({ ok: true });
}
