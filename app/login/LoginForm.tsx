'use client';
import { useState, FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'Incorrect email or password.',
  ACCOUNT_DISABLED: 'This account is disabled. Contact your administrator.',
  ACCOUNT_LOCKED: 'Account temporarily locked after too many failed attempts. Try again in 15 minutes.',
  MFA_REQUIRED: 'Enter the 6-digit code from your authenticator app.',
  MFA_INVALID: 'That code is incorrect or expired. Try again.',
  CredentialsSignin: 'Incorrect email or password.',
};

export default function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const callbackUrl = search?.get('callbackUrl') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signIn('credentials', {
      email: email.trim(),
      password,
      totp: totp.trim(),
      redirect: false,
      callbackUrl,
    });
    setSubmitting(false);
    if (!res) {
      setError('Unexpected error. Please try again.');
      return;
    }
    if (res.error) {
      if (res.error === 'MFA_REQUIRED') {
        setMfaRequired(true);
        setError(ERROR_MESSAGES.MFA_REQUIRED);
        return;
      }
      if (res.error === 'MFA_INVALID') {
        setMfaRequired(true);
        setError(ERROR_MESSAGES.MFA_INVALID);
        return;
      }
      setError(ERROR_MESSAGES[res.error] || 'Sign-in failed. Please try again.');
      return;
    }
    router.push(res.url || callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>
      {mfaRequired && (
        <div>
          <label htmlFor="totp" className="block text-sm font-medium mb-1">Authenticator code</label>
          <input
            id="totp"
            name="totp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={totp}
            onChange={(e) => setTotp(e.target.value.replace(/\D/g, ''))}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-slate-400"
            placeholder="123456"
            autoFocus
          />
          <p className="text-xs text-slate-500 mt-1">Open Google Authenticator (or similar) and enter the 6-digit code for this account.</p>
        </div>
      )}
      {error && (
        <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
