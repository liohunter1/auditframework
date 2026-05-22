import { headers } from 'next/headers';
import { getServerSession } from 'next-auth';
import { authOptions } from './authOptions';
import { prisma } from './prisma';

/**
 * Identity is handled in-app via NextAuth CredentialsProvider (email + password,
 * optional TOTP). The `currentUser`/`requireUser` API is preserved so existing
 * call-sites do not change.
 */
export async function currentUser() {
  const session = await getServerSession(authOptions);
  const uid = (session?.user as { id?: string } | undefined)?.id;
  if (!uid) return null;
  return prisma.user.findUnique({ where: { id: uid } });
}

export async function requireUser() {
  const u = await currentUser();
  if (!u) throw new Error('UNAUTHENTICATED');
  return u;
}

export function clientIp(): string {
  const h = headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local';
}

export const ROLES = ['Admin', 'Partner', 'Manager', 'Auditor', 'Reviewer', 'ClientReadOnly'] as const;
export type Role = typeof ROLES[number];

// Higher rank = more authority. Reviewer ranks with Auditor for execution but
// also has approval rights (see canApprove).
const ROLE_RANK: Record<string, number> = {
  Admin: 100,
  Partner: 80,
  Manager: 60,
  Reviewer: 40,
  Auditor: 40,
  ClientReadOnly: 0,
};

export function roleRank(role: string): number {
  return ROLE_RANK[role] ?? 0;
}

export function canAdvanceStep(role: string, ownerRole: string): boolean {
  // ClientReadOnly never advances steps.
  if (role === 'ClientReadOnly') return false;
  // A user can advance any step whose owner-role rank is at or below theirs.
  return roleRank(role) >= roleRank(ownerRole);
}

export function canApprove(role: string): boolean {
  return role === 'Admin' || role === 'Partner' || role === 'Manager' || role === 'Reviewer';
}

export function canManageUsers(role: string): boolean {
  return role === 'Admin';
}

export function canCreateClient(role: string): boolean {
  return role === 'Admin' || role === 'Partner' || role === 'Manager';
}

export function canCreateEngagement(role: string): boolean {
  return role === 'Admin' || role === 'Partner' || role === 'Manager';
}
