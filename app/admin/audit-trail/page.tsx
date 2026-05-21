import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const actionClass: Record<string, string> = {
  CREATE: 'bg-emerald-100 text-emerald-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-rose-100 text-rose-800',
  ADVANCE: 'bg-violet-100 text-violet-800',
  APPROVE: 'bg-amber-100 text-amber-800',
  EXPORT: 'bg-slate-200 text-slate-800',
  LOGIN: 'bg-emerald-50 text-emerald-700',
  LOGOUT: 'bg-slate-100 text-slate-600',
};

export default async function AuditTrailPage({ searchParams }: { searchParams: { action?: string; entity?: string; engagement?: string; limit?: string } }) {
  let me;
  try { me = await requireUser(); } catch { redirect('/login'); }
  if (!['Admin', 'Partner', 'Manager'].includes(me.role)) redirect('/');
  const where: any = {};
  if (searchParams.action) where.action = searchParams.action;
  if (searchParams.entity) where.entityType = searchParams.entity;
  if (searchParams.engagement) where.engagementId = searchParams.engagement;
  const limit = Math.min(Number(searchParams.limit || 200), 1000);

  const items = await prisma.auditTrail.findMany({ where, orderBy: { occurredAt: 'desc' }, take: limit, include: { user: true } });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Audit Trail</h1>
        <p className="text-sm text-slate-600">Forensic, append-only log of every state change in SAOS.</p>
      </div>

      <form className="card p-3 grid md:grid-cols-5 gap-2 items-end">
        <div><label className="label">Action</label>
          <select name="action" defaultValue={searchParams.action ?? ''} className="input w-full">
            <option value="">— any —</option>
            {['CREATE','UPDATE','DELETE','ADVANCE','APPROVE','EXPORT','LOGIN','LOGOUT'].map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div><label className="label">Entity type</label><input name="entity" defaultValue={searchParams.entity ?? ''} className="input w-full" /></div>
        <div><label className="label">Engagement ID</label><input name="engagement" defaultValue={searchParams.engagement ?? ''} className="input w-full" /></div>
        <div><label className="label">Limit</label><input name="limit" type="number" defaultValue={limit} className="input w-full" /></div>
        <div><button className="btn btn-primary">Filter</button></div>
      </form>

      <section className="card p-0 overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-100"><tr>
            <th className="text-left px-2 py-2">When</th>
            <th className="text-left px-2 py-2">Actor</th>
            <th className="text-left px-2 py-2">Action</th>
            <th className="text-left px-2 py-2">Entity</th>
            <th className="text-left px-2 py-2">Entity ID</th>
            <th className="text-left px-2 py-2">Engagement</th>
            <th className="text-left px-2 py-2">IP</th>
            <th className="text-left px-2 py-2">Details</th>
          </tr></thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-2 py-1.5 whitespace-nowrap">{new Date(t.occurredAt).toLocaleString()}</td>
                <td className="px-2 py-1.5">{t.user?.email ?? t.actorEmail ?? '—'}</td>
                <td className="px-2 py-1.5"><span className={`pill ${actionClass[t.action] ?? 'bg-slate-100 text-slate-700'}`}>{t.action}</span></td>
                <td className="px-2 py-1.5">{t.entityType}</td>
                <td className="px-2 py-1.5 font-mono text-[10px]">{t.entityId ?? '—'}</td>
                <td className="px-2 py-1.5 font-mono text-[10px]">{t.engagementId ?? '—'}</td>
                <td className="px-2 py-1.5">{t.ipAddress ?? '—'}</td>
                <td className="px-2 py-1.5 font-mono text-[10px] max-w-md truncate">{t.details ?? '—'}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={8} className="text-center py-6 text-slate-500">No trail entries match.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
