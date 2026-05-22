import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect('/');
  return (
    <div className="max-w-md mx-auto mt-24 card p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">SACCO Audit OS</h1>
        <p className="text-sm text-slate-500 mt-1">Sign in to your account.</p>
      </div>
      <LoginForm />
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200">
        <Link href="/forgot-password" className="hover:text-slate-700 underline">Forgot password?</Link>
        <span>Need access? Contact your administrator.</span>
      </div>
    </div>
  );
}
