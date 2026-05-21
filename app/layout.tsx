import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import React from 'react';
import { currentUser } from '@/lib/auth';
import LogoutButton from './_components/LogoutButton';

export const metadata: Metadata = {
  title: 'Sacco Audit OS (SAOS)',
  description: 'End-to-end cybersecurity & systems audit operating system for regulated SACCOs (DPA, SASRA, ISO 27001, NIST CSF, COBIT, CIS, OWASP, MITRE ATT&CK).',
};

const NAV: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: '/', label: 'Dashboard' },
  { href: '/clients', label: 'Clients' },
  { href: '/engagements', label: 'Engagements' },
  { href: '/evidence', label: 'Evidence' },
  { href: '/findings', label: 'Findings' },
  { href: '/risks', label: 'Risk Register' },
  { href: '/remediation', label: 'Remediation' },
  { href: '/compliance', label: 'DPA Compliance' },
  { href: '/crosswalk', label: 'Crosswalk' },
  { href: '/library', label: 'Library' },
  { href: '/admin', label: 'Admin', adminOnly: true },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="bg-brand-900 text-white shadow">
            <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center font-bold">SA</div>
                <div>
                  <div className="text-base font-semibold leading-tight">Sacco Audit OS (SAOS)</div>
                  <div className="text-[11px] text-brand-100/80 leading-tight">Cybersecurity &amp; Systems Audit Operating System</div>
                </div>
              </Link>
              <div className="flex items-center gap-4">
                <div className="text-[11px] text-brand-100/80 hidden md:block">DPA · SASRA · ISO 27001/27701/22301 · NIST CSF/800-53 · COBIT · CIS · OWASP · MITRE</div>
                {user ? (
                  <div className="flex items-center gap-2 text-xs">
                    <div className="text-right">
                      <div className="font-medium">{user.name}</div>
                      <div className="text-brand-100/80">{user.role}</div>
                    </div>
                    <LogoutButton />
                  </div>
                ) : (
                  <Link href="/login" className="text-xs px-3 py-1.5 rounded bg-brand-500 hover:bg-brand-400">Sign in</Link>
                )}
              </div>
            </div>
            <nav className="bg-brand-700">
              <div className="max-w-7xl mx-auto px-6 flex flex-wrap gap-1">
                {NAV.filter((n) => !n.adminOnly || user?.role === 'Admin').map((n) => (
                  <Link key={n.href} href={n.href} className="px-3 py-2 text-sm hover:bg-brand-600 rounded-t-md">
                    {n.label}
                  </Link>
                ))}
              </div>
            </nav>
          </header>
          <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6">{children}</main>
          <footer className="border-t border-slate-200 bg-white text-slate-500 text-xs">
            <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between">
              <span>SAOS · End-to-end audit operating system · Library artifacts are the source of truth.</span>
              <span>v1.0</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
