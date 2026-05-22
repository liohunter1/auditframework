import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authenticator } from '@otplib/preset-default';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prisma';
import { sendMail, totpEnrolledEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';
authenticator.options = { window: 1 };

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  let secret = '', code = '';
  try {
    const body = await req.json();
    secret = (body?.secret || '').toString();
    code = (body?.code || '').toString().replace(/\s+/g, '');
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!secret || !/^[0-9]{6}$/.test(code)) {
    return NextResponse.json({ error: 'Enter the 6-digit code from your authenticator app.' }, { status: 400 });
  }
  const ok = authenticator.check(code, secret);
  if (!ok) return NextResponse.json({ error: 'That code is incorrect. Try the latest code from your authenticator app.' }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: userId },
    data: { totpSecret: secret, totpEnabled: true },
  });

  try {
    const { subject, text, html } = totpEnrolledEmail(user.name, true);
    await sendMail({ to: user.email, subject, text, html });
  } catch (err) {
    console.error('[totp/enable] notify failed:', err);
  }

  return NextResponse.json({ ok: true });
}
