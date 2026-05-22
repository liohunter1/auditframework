import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, validatePasswordPolicy } from '@/lib/password';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let token = '', name = '', password = '';
  try {
    const body = await req.json();
    token = (body?.token || '').toString();
    name = (body?.name || '').toString().trim();
    password = (body?.password || '').toString();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!token || !name || !password) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
  }
  const errors = validatePasswordPolicy(password);
  if (errors.length) return NextResponse.json({ error: errors.join(' ') }, { status: 400 });

  const invite = await prisma.invite.findUnique({ where: { token } });
  if (!invite || invite.acceptedAt || invite.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: 'This invitation is invalid or has expired.' }, { status: 400 });
  }

  const email = invite.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  const hash = await hashPassword(password);

  if (existing) {
    // Account already exists (e.g. seeded admin) — update its credentials and role from the invite.
    await prisma.$transaction([
      prisma.user.update({
        where: { id: existing.id },
        data: {
          name,
          role: invite.role,
          passwordHash: hash,
          passwordChangedAt: new Date(),
          mustChangePassword: false,
          active: true,
          emailVerified: true,
          failedLoginCount: 0,
          lockedUntil: null,
        },
      }),
      prisma.invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } }),
    ]);
  } else {
    await prisma.$transaction([
      prisma.user.create({
        data: {
          email,
          name,
          role: invite.role,
          passwordHash: hash,
          passwordChangedAt: new Date(),
          mustChangePassword: false,
          active: true,
          emailVerified: true,
        },
      }),
      prisma.invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } }),
    ]);
  }

  return NextResponse.json({ ok: true });
}
