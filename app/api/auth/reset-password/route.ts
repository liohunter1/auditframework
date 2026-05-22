import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, validatePasswordPolicy } from '@/lib/password';
import { sendMail, passwordChangedEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let token = '', password = '';
  try {
    const body = await req.json();
    token = (body?.token || '').toString();
    password = (body?.password || '').toString();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!token || !password) {
    return NextResponse.json({ error: 'Missing token or password.' }, { status: 400 });
  }
  const errors = validatePasswordPolicy(password);
  if (errors.length) return NextResponse.json({ error: errors.join(' ') }, { status: 400 });

  const reset = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!reset || reset.usedAt || reset.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 });
  }
  const user = await prisma.user.findUnique({ where: { id: reset.userId } });
  if (!user || !user.active) {
    return NextResponse.json({ error: 'Account not found or disabled.' }, { status: 400 });
  }

  const hash = await hashPassword(password);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hash,
        passwordChangedAt: new Date(),
        mustChangePassword: false,
        failedLoginCount: 0,
        lockedUntil: null,
      },
    }),
    prisma.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
  ]);

  try {
    const { subject, text, html } = passwordChangedEmail(user.name);
    await sendMail({ to: user.email, subject, text, html });
  } catch (err) {
    console.error('[reset-password] notify failed:', err);
  }

  return NextResponse.json({ ok: true });
}
