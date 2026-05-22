import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { authenticator } from '@otplib/preset-default';
import { prisma } from './prisma';

// Auth errors are surfaced to the UI via NextAuth's `error` field on the
// signIn() result.  Keep these as well-known constants so the form can react.
export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCOUNT_DISABLED: 'ACCOUNT_DISABLED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  MFA_REQUIRED: 'MFA_REQUIRED',
  MFA_INVALID: 'MFA_INVALID',
} as const;

const MAX_FAILED_BEFORE_LOCK = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
// otplib defaults: 6 digits, 30 s window, SHA-1 — RFC 6238 (compatible with Google Authenticator).
authenticator.options = { window: 1 };

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        totp: { label: 'Authenticator code', type: 'text' },
      },
      async authorize(creds) {
        const email = (creds?.email ?? '').toString().trim().toLowerCase();
        const password = (creds?.password ?? '').toString();
        const totp = (creds?.totp ?? '').toString().replace(/\s+/g, '');
        if (!email || !password) throw new Error(AUTH_ERRORS.INVALID_CREDENTIALS);

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) throw new Error(AUTH_ERRORS.INVALID_CREDENTIALS);
        if (!user.active) throw new Error(AUTH_ERRORS.ACCOUNT_DISABLED);
        if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
          throw new Error(AUTH_ERRORS.ACCOUNT_LOCKED);
        }

        const passwordOk = await bcrypt.compare(password, user.passwordHash);
        if (!passwordOk) {
          const next = user.failedLoginCount + 1;
          const shouldLock = next >= MAX_FAILED_BEFORE_LOCK;
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginCount: shouldLock ? 0 : next,
              lockedUntil: shouldLock ? new Date(Date.now() + LOCK_DURATION_MS) : user.lockedUntil,
            },
          });
          throw new Error(shouldLock ? AUTH_ERRORS.ACCOUNT_LOCKED : AUTH_ERRORS.INVALID_CREDENTIALS);
        }

        if (user.totpEnabled && user.totpSecret) {
          if (!totp) throw new Error(AUTH_ERRORS.MFA_REQUIRED);
          const ok = authenticator.check(totp, user.totpSecret);
          if (!ok) throw new Error(AUTH_ERRORS.MFA_INVALID);
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginCount: 0, lockedUntil: null },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
        } as any;
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 60 * 60 * 12 },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = (user as any).id;
        token.email = (user as any).email;
        token.name = (user as any).name;
        token.role = (user as any).role;
        (token as any).mustChangePassword = (user as any).mustChangePassword ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as Record<string, unknown>).id = token.uid;
        (session.user as Record<string, unknown>).role = token.role;
        (session.user as Record<string, unknown>).email = token.email;
        (session.user as Record<string, unknown>).name = token.name;
        (session.user as Record<string, unknown>).mustChangePassword = (token as any).mustChangePassword ?? false;
      }
      return session;
    },
  },
  pages: { signIn: '/login' },
};
