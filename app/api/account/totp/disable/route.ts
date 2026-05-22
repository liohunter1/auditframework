import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/password';
import { sendMail, totpEnrolledEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  let password = '';
  try {
    const body = await req.json();
    password = (body?.password || '').toString();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!password) return NextResponse.json({ error: 'Confirm your password to disable two-factor.' }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.passwordHash) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return NextResponse.json({ error: 'Password is incorrect.' }, { status: 400 });

  await prisma.user.update({
    where: { id: user.id },
    data: { totpSecret: null, totpEnabled: false },
  });

  try {
    const { subject, text, html } = totpEnrolledEmail(user.name, false);
    await sendMail({ to: user.email, subject, text, html });
  } catch (err) {
    console.error('[totp/disable] notify failed:', err);
  }

  return NextResponse.json({ ok: true });
}
