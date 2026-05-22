'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function SignupForm({ token, email }: { token: string; email: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/accept-invite', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, name: name.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data?.error || 'Could not create your account.'); return; }
      router.push('/login?message=Account+created.+Sign+in+with+your+new+password.');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input type="email" value={email} disabled
          className="w-full rounded border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Full name</label>
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Password</label>
        <input type="password" required minLength={10} autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
        <p className="text-xs text-slate-500 mt-1">Minimum 10 characters, with upper, lower, and a digit.</p>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Confirm password</label>
        <input type="password" required minLength={10} autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
      </div>
      {error && <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2">{error}</div>}
      <button type="submit" disabled={submitting} className="btn btn-primary w-full disabled:opacity-50">
        {submitting ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
