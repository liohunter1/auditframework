import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ResetForm from './ResetForm';

export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = (searchParams?.token || '').toString();
  const reset = token
    ? await prisma.passwordResetToken.findUnique({ where: { token } })
    : null;
  const valid = !!(reset && !reset.usedAt && reset.expiresAt.getTime() > Date.now());

  return (
    <div className="max-w-md mx-auto mt-24 card p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Choose a new password</h1>
      </div>
      {!valid ? (
        <div className="space-y-4">
          <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-3">
            This password reset link is invalid, has already been used, or has expired.
          </div>
          <Link href="/forgot-password" className="btn btn-primary w-full text-center">Request a new link</Link>
        </div>
      ) : (
        <ResetForm token={token} />
      )}
      <div className="text-xs text-slate-500 pt-2 border-t border-slate-200">
        <Link href="/login" className="hover:text-slate-700 underline">Back to sign in</Link>
      </div>
    </div>
  );
}
