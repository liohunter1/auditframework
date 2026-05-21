import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let user;
  try { user = await requireUser(); } catch { redirect('/login'); }
  if (user.role !== 'Admin') redirect('/');
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Administration</h1>
        <div className="text-sm text-slate-600">Signed in as <b>{user.name}</b> ({user.role}).</div>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/admin/users" className="card p-5 hover:shadow-md">
          <div className="text-xs uppercase text-slate-500">User management</div>
          <div className="text-lg font-semibold mt-1">Users &amp; Roles</div>
          <div className="text-xs text-slate-500 mt-2">Create users, set roles (Admin / Partner / Manager / Auditor / Reviewer / ClientReadOnly), reset passwords.</div>
        </Link>
        <Link href="/admin/audit-trail" className="card p-5 hover:shadow-md">
          <div className="text-xs uppercase text-slate-500">Forensic log</div>
          <div className="text-lg font-semibold mt-1">Audit Trail</div>
          <div className="text-xs text-slate-500 mt-2">Every state change captured: who, when, from where, action, entity, details.</div>
        </Link>
        <Link href="/crosswalk" className="card p-5 hover:shadow-md">
          <div className="text-xs uppercase text-slate-500">Reference data</div>
          <div className="text-lg font-semibold mt-1">Standards Crosswalk</div>
          <div className="text-xs text-slate-500 mt-2">DPA · SASRA · ISO · NIST · COBIT · CIS · OWASP authority mapping.</div>
        </Link>
      </div>
    </div>
  );
}
