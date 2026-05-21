import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { createSession, setSessionCookie } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function VerifyPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = (searchParams?.token || '').trim();
  if (!token) {
    return wrap('Missing verification token.', 'error');
  }
  const rec = await prisma.emailVerificationToken.findUnique({ where: { token }, include: { user: true } });
  if (!rec) return wrap('Invalid verification token.', 'error');
  if (rec.usedAt) return wrap('This verification link has already been used.', 'info');
  if (rec.expiresAt < new Date()) return wrap('This verification link has expired. Sign up again or request a new link.', 'error');

  const user = rec.user;
  // The user becomes active iff they were either the first user (Admin) or accepted via invite.
  // We infer this from invite acceptance OR being Admin; otherwise the Admin must still approve.
  const wasInvited = await prisma.invite.findFirst({ where: { email: user.email.toLowerCase(), acceptedAt: { not: null } } });
  const shouldActivate = user.role === 'Admin' || !!wasInvited;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, active: shouldActivate ? true : user.active },
    }),
    prisma.emailVerificationToken.update({ where: { id: rec.id }, data: { usedAt: new Date() } }),
  ]);

  await logTrail({
    userId: user.id, actorEmail: user.email, action: 'UPDATE', entityType: 'User', entityId: user.id,
    details: { emailVerified: true, activated: shouldActivate },
  });

  if (shouldActivate) {
    const sessionToken = await createSession(user.id);
    setSessionCookie(sessionToken);
    redirect('/');
  }

  return wrap(
    'Email verified. Your account is awaiting Administrator approval — you will be able to sign in once activated.',
    'info'
  );
}

function wrap(message: string, kind: 'error' | 'info') {
  const cls = kind === 'error'
    ? 'border-rose-200 bg-rose-50 text-rose-800'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800';
  return (
    <div className="max-w-md mx-auto mt-10 card p-6">
      <h1 className="text-xl font-semibold mb-3">Email verification</h1>
      <div className={`text-sm rounded border px-3 py-2 ${cls}`}>{message}</div>
      <div className="mt-4 text-xs text-slate-500">
        <Link href="/login" className="text-brand-700 hover:underline">Back to sign in</Link>
      </div>
    </div>
  );
}
