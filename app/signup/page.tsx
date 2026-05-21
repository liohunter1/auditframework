import { redirect } from 'next/navigation';
import Link from 'next/link';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { hashPassword, currentUser } from '@/lib/auth';
import { sendMail, verificationEmail, appBaseUrl } from '@/lib/mailer';
import { logTrail } from '@/lib/trail';

export const dynamic = 'force-dynamic';

async function signup(formData: FormData) {
  'use server';
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const inviteToken = String(formData.get('invite') || '').trim();

  if (!name || !email || !password) {
    redirect('/signup?err=' + encodeURIComponent('Name, email and password are required.'));
  }
  if (password.length < 10) {
    redirect('/signup?err=' + encodeURIComponent('Password must be at least 10 characters.'));
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect('/signup?err=' + encodeURIComponent('Please provide a valid email address.'));
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect('/signup?err=' + encodeURIComponent('An account with that email already exists. Sign in instead.'));
  }

  const userCount = await prisma.user.count();
  // Closed self-signup: invitation token required.
  // The bootstrap Admin is created by `prisma/seed.mjs` (BOOTSTRAP_ADMIN_EMAIL).
  let role = 'Auditor';
  let autoActivateOnVerify = false;
  let invite = null as null | Awaited<ReturnType<typeof prisma.invite.findUnique>>;

  if (inviteToken) {
    invite = await prisma.invite.findUnique({ where: { token: inviteToken } });
    if (!invite || invite.acceptedAt || invite.expiresAt < new Date() || invite.email.toLowerCase() !== email) {
      redirect('/signup?err=' + encodeURIComponent('Invitation is invalid, expired, or does not match the email provided.'));
    }
    role = invite.role;
    autoActivateOnVerify = true;
  } else {
    redirect('/signup?err=' + encodeURIComponent('Self-signup is closed. Please request an invitation from an administrator.'));
  }
  // Suppress unused-var lint while keeping userCount around for telemetry.
  void userCount;

  const user = await prisma.user.create({
    data: {
      email,
      name,
      role,
      passwordHash: hashPassword(password),
      active: false,
      emailVerified: false,
    },
  });

  if (invite) {
    await prisma.invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } });
  }

  const token = crypto.randomBytes(32).toString('hex');
  await prisma.emailVerificationToken.create({
    data: { userId: user.id, token, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });

  const link = `${appBaseUrl()}/verify?token=${token}`;
  const mail = verificationEmail(name, link);
  try {
    await sendMail({ to: email, subject: mail.subject, text: mail.text, html: mail.html });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[signup] sendMail failed', e);
    redirect('/signup?err=' + encodeURIComponent('Account created but the verification email could not be sent. Contact your administrator.'));
  }

  await logTrail({
    userId: user.id, actorEmail: user.email, action: 'CREATE', entityType: 'User', entityId: user.id,
    details: { signup: true, role, autoActivateOnVerify, viaInvite: !!invite },
  });

  redirect('/signup?sent=1&email=' + encodeURIComponent(email));
}

export default async function SignupPage({ searchParams }: { searchParams: { err?: string; sent?: string; email?: string; invite?: string } }) {
  const me = await currentUser();
  if (me) redirect('/');

  const userCount = await prisma.user.count();
  const isFirstUser = userCount === 0;
  const inviteToken = (searchParams?.invite || '').trim();
  let invite = null as null | { email: string; role: string; expiresAt: Date; acceptedAt: Date | null };
  let inviteError: string | null = null;
  if (inviteToken) {
    const inv = await prisma.invite.findUnique({ where: { token: inviteToken } });
    if (!inv) inviteError = 'Invitation not found.';
    else if (inv.acceptedAt) inviteError = 'Invitation has already been accepted.';
    else if (inv.expiresAt < new Date()) inviteError = 'Invitation has expired.';
    else invite = inv;
  }
  void isFirstUser;

  if (searchParams?.sent === '1') {
    return (
      <div className="max-w-md mx-auto mt-10 card p-6">
        <h1 className="text-xl font-semibold mb-2">Check your email</h1>
        <p className="text-sm text-slate-600">
          We sent a verification link to <span className="font-mono">{searchParams.email}</span>.
          Open it to confirm your address. The link expires in 24 hours.
        </p>
        <div className="mt-4 text-xs text-slate-500">
          <Link href="/login" className="text-brand-700 hover:underline">Back to sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-10 card p-6">
      <h1 className="text-xl font-semibold mb-1">Create your SAOS account</h1>
      <p className="text-xs text-slate-500 mb-4">
        {invite
          ? `You have been invited as ${invite.role}. Complete the form to accept.`
          : 'Self-signup is closed. You need an invitation token from an administrator.'}
      </p>

      {searchParams?.err && (
        <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded px-3 py-2 mb-3">
          {searchParams.err}
        </div>
      )}
      {inviteError && (
        <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded px-3 py-2 mb-3">
          {inviteError}
        </div>
      )}

      <form action={signup} className="space-y-3">
        <input type="hidden" name="invite" value={inviteToken} />
        <div>
          <label className="label">Full name</label>
          <input name="name" required className="input w-full" autoComplete="name" />
        </div>
        <div>
          <label className="label">Email</label>
          <input
            name="email"
            type="email"
            required
            className="input w-full"
            autoComplete="email"
            defaultValue={invite?.email ?? ''}
            readOnly={!!invite}
          />
        </div>
        <div>
          <label className="label">Password (min 10 characters)</label>
          <input name="password" type="password" required minLength={10} className="input w-full" autoComplete="new-password" />
        </div>
        <button className="btn btn-primary w-full" disabled={!invite}>
          Create account
        </button>
      </form>

      <div className="mt-4 text-xs text-slate-500">
        Already have an account? <Link href="/login" className="text-brand-700 hover:underline">Sign in</Link>
      </div>
    </div>
  );
}
