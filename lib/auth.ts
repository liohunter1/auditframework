import { cookies, headers } from 'next/headers';
import crypto from 'crypto';
import { prisma } from './prisma';

const SESSION_COOKIE = 'saos_session';

export function hashPassword(pw: string): string {
  return crypto.createHash('sha256').update('saos:' + pw).digest('hex');
}

export function verifyPassword(pw: string, hash: string): boolean {
  return hashPassword(pw) === hash;
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12);
  await prisma.session.create({ data: { userId, token, expiresAt } });
  return token;
}

export function setSessionCookie(token: string) {
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 12,
  });
}

export function clearSessionCookie() {
  cookies().set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
}

export async function currentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { token }, include: { user: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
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
