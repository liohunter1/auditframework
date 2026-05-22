import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword, validatePasswordPolicy } from '@/lib/password';
import { sendMail, passwordChangedEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  let currentPassword = '', newPassword = '';
  try {
    const body = await req.json();
    currentPassword = (body?.currentPassword || '').toString();
    newPassword = (body?.newPassword || '').toString();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Both current and new password are required.' }, { status: 400 });
  }
  const errors = validatePasswordPolicy(newPassword);
  if (errors.length) return NextResponse.json({ error: errors.join(' ') }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.passwordHash) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });

  const ok = await verifyPassword(currentPassword, user.passwordHash);
  if (!ok) return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });

  const hash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: hash,
      passwordChangedAt: new Date(),
      mustChangePassword: false,
    },
  });

  try {
    const { subject, text, html } = passwordChangedEmail(user.name);
    await sendMail({ to: user.email, subject, text, html });
  } catch (err) {
    console.error('[change-password] notify failed:', err);
  }

  return NextResponse.json({ ok: true });
}
