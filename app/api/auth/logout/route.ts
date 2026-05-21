import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { clearSessionCookie, currentUser } from '@/lib/auth';
import { logTrail } from '@/lib/trail';

export async function POST() {
  const u = await currentUser();
  const token = cookies().get('saos_session')?.value;
  if (token) {
    try { await prisma.session.delete({ where: { token } }); } catch {}
  }
  clearSessionCookie();
  if (u) await logTrail({ userId: u.id, actorEmail: u.email, action: 'LOGOUT', entityType: 'User', entityId: u.id });
  return NextResponse.json({ ok: true });
}
