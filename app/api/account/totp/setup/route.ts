import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authenticator } from '@otplib/preset-default';
import QRCode from 'qrcode';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const ISSUER = 'SAOS Audit OS';

export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });

  // Generate but do NOT persist. The client will POST /api/account/totp/enable with the
  // secret echoed back along with a verification code.
  const secret = authenticator.generateSecret();
  const otpauth = authenticator.keyuri(user.email, ISSUER, secret);
  const qrDataUrl = await QRCode.toDataURL(otpauth, { width: 240, margin: 1 });

  return NextResponse.json({ secret, otpauth, qrDataUrl, alreadyEnabled: user.totpEnabled });
}
