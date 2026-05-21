import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { revalidatePath } from 'next/cache';
import { severity, severityClass } from '@/lib/severity';

export const dynamic = 'force-dynamic';

async function setStatus(formData: FormData) {
  'use server';
  const id = String(formData.get('id'));
  const status = String(formData.get('status'));
  await prisma.remediationAction.update({
    where: { id },
    data: { status, closedAt: status === 'Closed' ? new Date() : null },
  });
  revalidatePath('/remediation');
}

export default async function Remediation() {
  const items = await prisma.remediationAction.findMany({
    include: { finding: { include: { engagement: true } } },
    orderBy: { createdAt: 'desc' },
  });
  const today = Date.now();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Remediation Tracker</h1>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-3 py-2">Finding</th>
              <th className="text-left px-3 py-2">Severity</th>
              <th className="text-left px-3 py-2">Owner</th>
              <th className="text-left px-3 py-2">Target</th>
              <th className="text-left px-3 py-2">Days</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => {
              const { sev } = severity(r.finding.likelihood, r.finding.impact, r.finding.sensitiveOverlay);
              const days = r.targetDate ? Math.round((new Date(r.targetDate).getTime() - today) / 86400000) : null;
              const overdue = days != null && days < 0 && r.status !== 'Closed';
              return (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">
                    <Link href={`/findings/${r.findingId}`} className="text-brand-600 hover:underline font-mono">{r.finding.ref}</Link>
                    <div className="text-xs text-slate-500 truncate max-w-xs">{r.action}</div>
                  </td>
                  <td className="px-3 py-2"><span className={`pill ${severityClass(sev)}`}>{sev}</span></td>
                  <td className="px-3 py-2">{r.owner}</td>
                  <td className="px-3 py-2 text-xs">{r.targetDate ? new Date(r.targetDate).toLocaleDateString() : '—'}</td>
                  <td className={`px-3 py-2 text-xs ${overdue ? 'text-red-600 font-semibold' : ''}`}>{days == null ? '—' : overdue ? `${-days}d overdue` : `${days}d left`}</td>
                  <td className="px-3 py-2">
                    <form action={setStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <select name="status" defaultValue={r.status} className="input">
                        {['NotStarted','InProgress','AwaitingRetest','Closed','RiskAccepted'].map((s) => <option key={s}>{s}</option>)}
                      </select>
                      <button className="btn btn-ghost">Save</button>
                    </form>
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-500">{r.finding.engagement.code}</td>
                </tr>
              );
            })}
            {items.length === 0 && <tr><td colSpan={7} className="text-center py-6 text-slate-500">No remediation actions.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
