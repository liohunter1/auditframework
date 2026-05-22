import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import ForgotForm from './ForgotForm';

export const dynamic = 'force-dynamic';

export default async function ForgotPasswordPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect('/');
  return (
    <div className="max-w-md mx-auto mt-24 card p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="text-sm text-slate-500 mt-1">Enter your email and we&apos;ll send you a reset link.</p>
      </div>
      <ForgotForm />
      <div className="text-xs text-slate-500 pt-2 border-t border-slate-200">
        <Link href="/login" className="hover:text-slate-700 underline">Back to sign in</Link>
      </div>
    </div>
  );
}
