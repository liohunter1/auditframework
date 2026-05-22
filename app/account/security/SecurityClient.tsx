'use client';
import { useState, FormEvent } from 'react';
import Image from 'next/image';

type Props = {
  totpEnabled: boolean;
  mustChangePassword: boolean;
  passwordChangedAt: string | null;
};

export default function SecurityClient({ totpEnabled, mustChangePassword, passwordChangedAt }: Props) {
  // ---- Password change ----
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwOk, setPwOk] = useState(false);

  async function onChangePassword(e: FormEvent) {
    e.preventDefault();
    setPwError(null); setPwOk(false);
    if (newPw !== confirmPw) { setPwError('New passwords do not match.'); return; }
    setPwSubmitting(true);
    try {
      const res = await fetch('/api/account/change-password', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setPwError(data?.error || 'Could not change password.'); return; }
      setPwOk(true); setCurPw(''); setNewPw(''); setConfirmPw('');
    } finally {
      setPwSubmitting(false);
    }
  }

  // ---- TOTP enrol ----
  const [enabled, setEnabled] = useState(totpEnabled);
  const [setupBusy, setSetupBusy] = useState(false);
  const [enroll, setEnroll] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [code, setCode] = useState('');
  const [totpError, setTotpError] = useState<string | null>(null);

  async function startEnroll() {
    setSetupBusy(true); setTotpError(null);
    try {
      const res = await fetch('/api/account/totp/setup', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) { setTotpError(data?.error || 'Could not start enrolment.'); return; }
      setEnroll({ secret: data.secret, qrDataUrl: data.qrDataUrl });
    } finally {
      setSetupBusy(false);
    }
  }

  async function confirmEnroll(e: FormEvent) {
    e.preventDefault();
    if (!enroll) return;
    setSetupBusy(true); setTotpError(null);
    try {
      const res = await fetch('/api/account/totp/enable', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ secret: enroll.secret, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setTotpError(data?.error || 'Could not enable two-factor.'); return; }
      setEnabled(true); setEnroll(null); setCode('');
    } finally {
      setSetupBusy(false);
    }
  }

  // ---- TOTP disable ----
  const [disablePw, setDisablePw] = useState('');
  const [disableBusy, setDisableBusy] = useState(false);

  async function disable() {
    setDisableBusy(true); setTotpError(null);
    try {
      const res = await fetch('/api/account/totp/disable', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: disablePw }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setTotpError(data?.error || 'Could not disable two-factor.'); return; }
      setEnabled(false); setDisablePw('');
    } finally {
      setDisableBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {mustChangePassword && (
        <div className="text-sm rounded border border-amber-300 bg-amber-50 text-amber-900 px-3 py-3">
          You must change your password before continuing to use the system.
        </div>
      )}

      {/* Password section */}
      <section className="card p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Change password</h2>
          {passwordChangedAt && (
            <p className="text-xs text-slate-500 mt-1">Last changed {new Date(passwordChangedAt).toLocaleString()}.</p>
          )}
        </div>
        <form onSubmit={onChangePassword} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Current password</label>
            <input type="password" autoComplete="current-password" required value={curPw}
              onChange={(e) => setCurPw(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">New password</label>
            <input type="password" autoComplete="new-password" required minLength={10} value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
            <p className="text-xs text-slate-500 mt-1">Minimum 10 characters, with upper, lower, and a digit.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirm new password</label>
            <input type="password" autoComplete="new-password" required minLength={10} value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
          </div>
          {pwError && <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2">{pwError}</div>}
          {pwOk && <div className="text-sm rounded border border-green-300 bg-green-50 text-green-800 px-3 py-2">Password updated.</div>}
          <button type="submit" disabled={pwSubmitting} className="btn btn-primary disabled:opacity-50">
            {pwSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </section>

      {/* TOTP section */}
      <section className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Two-factor authentication</h2>
          <span className={`text-xs px-2 py-0.5 rounded-full ${enabled ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}`}>
            {enabled ? 'Enabled' : 'Disabled'}
          </span>
        </div>
        <p className="text-sm text-slate-600">
          Use Google Authenticator, Authy, 1Password, or any RFC&nbsp;6238 TOTP app.
        </p>

        {!enabled && !enroll && (
          <button onClick={startEnroll} disabled={setupBusy} className="btn btn-primary disabled:opacity-50">
            {setupBusy ? 'Preparing…' : 'Set up authenticator app'}
          </button>
        )}

        {!enabled && enroll && (
          <form onSubmit={confirmEnroll} className="space-y-3">
            <div className="flex flex-col items-center gap-3 p-4 rounded border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={enroll.qrDataUrl} alt="TOTP QR code" width={240} height={240} className="rounded bg-white p-2" />
              <div className="text-xs text-slate-600 text-center">
                Or enter this secret manually:<br />
                <code className="text-[11px] font-mono break-all">{enroll.secret}</code>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Enter the 6-digit code from your app</label>
              <input type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required
                value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-slate-400"
                placeholder="123456" autoFocus />
            </div>
            {totpError && <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2">{totpError}</div>}
            <div className="flex gap-2">
              <button type="submit" disabled={setupBusy} className="btn btn-primary disabled:opacity-50">
                {setupBusy ? 'Verifying…' : 'Verify and enable'}
              </button>
              <button type="button" onClick={() => { setEnroll(null); setCode(''); setTotpError(null); }} className="btn btn-ghost">
                Cancel
              </button>
            </div>
          </form>
        )}

        {enabled && (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">Two-factor authentication is active on this account.</p>
            <div>
              <label className="block text-sm font-medium mb-1">Confirm your password to disable</label>
              <input type="password" autoComplete="current-password" value={disablePw}
                onChange={(e) => setDisablePw(e.target.value)}
                className="w-full max-w-sm rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" />
            </div>
            {totpError && <div className="text-sm rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2">{totpError}</div>}
            <button onClick={disable} disabled={disableBusy || !disablePw} className="btn btn-ghost text-red-700 border border-red-200 disabled:opacity-50">
              {disableBusy ? 'Disabling…' : 'Disable two-factor'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
