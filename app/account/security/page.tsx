import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prisma';
import SecurityClient from './SecurityClient';

export const dynamic = 'force-dynamic';

export default async function AccountSecurityPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) redirect('/login?callbackUrl=/account/security');

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, role: true, totpEnabled: true, mustChangePassword: true, passwordChangedAt: true },
  });
  if (!user) redirect('/login');

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Account security</h1>
        <p className="text-sm text-slate-500 mt-1">Signed in as <b>{user.email}</b> — role <b>{user.role}</b></p>
      </div>
      <SecurityClient
        totpEnabled={user.totpEnabled}
        mustChangePassword={user.mustChangePassword}
        passwordChangedAt={user.passwordChangedAt ? user.passwordChangedAt.toISOString() : null}
      />
    </div>
  );
}
