'use client';
import { useState, FormEvent } from 'react';

export default function ForgotForm() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error('Request failed');
      setDone(true);
    } catch {
      setError('Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="text-sm rounded border border-green-300 bg-green-50 text-green-800 px-3 py-3">
        If an account exists for <b>{email}</b>, a password reset link has been sent. Check your inbox (and spam folder). The link expires in 1 hour.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
        <input
          id="email" type="email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>
      {error && <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2">{error}</div>}
      <button type="submit" disabled={submitting} className="btn btn-primary w-full disabled:opacity-50">
        {submitting ? 'Sending…' : 'Send reset link'}
      </button>
    </form>
  );
}
