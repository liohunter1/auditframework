import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import SignupForm from './SignupForm';

export const dynamic = 'force-dynamic';

export default async function SignupPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = (searchParams?.token || '').toString();
  const invite = token
    ? await prisma.invite.findUnique({ where: { token } })
    : null;
  const valid = !!(invite && !invite.acceptedAt && invite.expiresAt.getTime() > Date.now());

  return (
    <div className="max-w-md mx-auto mt-24 card p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Activate your account</h1>
        {valid && invite && (
          <p className="text-sm text-slate-500 mt-1">Setting up <b>{invite.email}</b> · role <b>{invite.role}</b></p>
        )}
      </div>
      {!valid ? (
        <div className="space-y-4">
          <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-3">
            This invitation link is invalid, has already been used, or has expired. Ask your administrator to send a new one.
          </div>
          <Link href="/login" className="btn btn-primary w-full text-center">Back to sign in</Link>
        </div>
      ) : invite ? (
        <SignupForm token={token} email={invite.email} />
      ) : null}
    </div>
  );
}
