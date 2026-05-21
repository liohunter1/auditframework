import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { verifyPassword, createSession, setSessionCookie } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { currentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

async function login(formData: FormData) {
  'use server';
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect('/login?error=invalid');
  }
  if (!user.emailVerified) {
    redirect('/login?error=unverified');
  }
  if (!user.active) {
    redirect('/login?error=inactive');
  }
  const token = await createSession(user.id);
  setSessionCookie(token);
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'LOGIN', entityType: 'User', entityId: user.id });
  redirect('/');
}

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const u = await currentUser();
  if (u) redirect('/');

  const errMap: Record<string, string> = {
    invalid: 'Invalid email or password.',
    unverified: 'Email address has not been verified. Please check your inbox for the verification link.',
    inactive: 'Your account is not yet active. Please wait for an administrator to approve it.',
  };
  const err = searchParams?.error ? (errMap[searchParams.error] ?? 'Sign-in failed.') : null;

  return (
    <div className="max-w-md mx-auto mt-10 card p-6">
      <h1 className="text-xl font-semibold mb-1">Sign in to SAOS</h1>
      <p className="text-xs text-slate-500 mb-4">Sacco Audit OS — restricted to authorised audit personnel.</p>
      {err && <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded px-3 py-2 mb-3">{err}</div>}
      <form action={login} className="space-y-3">
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" required className="input w-full" autoComplete="email" />
        </div>
        <div>
          <label className="label">Password</label>
          <input name="password" type="password" required className="input w-full" autoComplete="current-password" />
        </div>
        <button className="btn btn-primary w-full">Sign in</button>
      </form>
      <div className="mt-4 text-xs text-slate-500">
        Have an invitation? <Link href="/signup" className="text-brand-700 hover:underline">Accept invite &amp; sign up</Link>.
      </div>
    </div>
  );
}
