import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { severity, severityClass } from '@/lib/severity';

export const dynamic = 'force-dynamic';

export default async function ClientPage({ params }: { params: { id: string } }) {
  try { await requireUser(); } catch { redirect('/login'); }
  const client = await prisma.client.findFirst({
    where: { OR: [{ id: params.id }, { code: params.id }] },
    include: {
      engagements: { orderBy: { createdAt: 'desc' }, include: { template: true } },
      findings: true,
      risks: true,
    },
  });
  if (!client) notFound();

  const sev: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
  for (const f of client.findings) sev[severity(f.likelihood, f.impact, f.sensitiveOverlay).sev]++;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-slate-500 font-mono">{client.code}</div>
          <h1 className="text-2xl font-bold">{client.name}</h1>
          <div className="text-sm text-slate-600">{client.sector ?? 'Sector n/a'} · {client.jurisdiction}</div>
        </div>
        <Link href={`/clients/${client.id}/engagements/new`} className="btn btn-primary">+ New engagement</Link>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(['Critical','High','Medium','Low','Info'] as const).map((s) => (
          <div key={s} className="card p-4 text-center">
            <span className={`pill ${severityClass(s)}`}>{s}</span>
            <div className="text-2xl font-bold mt-2">{sev[s]}</div>
          </div>
        ))}
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Engagements</h2>
        {client.engagements.length === 0 ? (
          <p className="text-sm text-slate-500">No engagements yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-100"><tr>
              <th className="text-left px-3 py-2">Code</th>
              <th className="text-left px-3 py-2">Template</th>
              <th className="text-left px-3 py-2">Period</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="text-left px-3 py-2"></th>
            </tr></thead>
            <tbody>
              {client.engagements.map((e) => (
                <tr key={e.id} className="border-t">
                  <td className="px-3 py-2 font-mono"><Link href={`/engagements/${e.id}`} className="text-brand-700 hover:underline">{e.code}</Link></td>
                  <td className="px-3 py-2">{e.template?.name ?? '—'}</td>
                  <td className="px-3 py-2 text-xs">{new Date(e.periodStart).toLocaleDateString()} → {new Date(e.periodEnd).toLocaleDateString()}</td>
                  <td className="px-3 py-2">{e.status}</td>
                  <td className="px-3 py-2 text-right">
                    <Link href={`/engagements/${e.id}/workflow`} className="btn btn-ghost">Workflow</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="text-lg font-semibold mb-3">Open risks ({client.risks.filter(r => r.status === 'Open').length})</h2>
          <ul className="text-sm space-y-1">
            {client.risks.slice(0, 8).map((r) => (
              <li key={r.id} className="flex justify-between border-b py-1">
                <span><span className="font-mono text-xs">{r.ref}</span> {r.title}</span>
                <span className="text-xs text-slate-500">{r.category} · {r.treatment}</span>
              </li>
            ))}
            {client.risks.length === 0 && <li className="text-slate-500">No risks recorded.</li>}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="text-lg font-semibold mb-3">Recent findings</h2>
          <ul className="text-sm space-y-1">
            {client.findings.slice(0, 8).map((f) => {
              const s = severity(f.likelihood, f.impact, f.sensitiveOverlay);
              return (
                <li key={f.id} className="flex justify-between border-b py-1">
                  <Link href={`/findings/${f.id}`} className="text-brand-700 hover:underline truncate"><span className="font-mono text-xs">{f.ref}</span> {f.title}</Link>
                  <span className={`pill ${severityClass(s.sev)}`}>{s.sev}</span>
                </li>
              );
            })}
            {client.findings.length === 0 && <li className="text-slate-500">No findings recorded.</li>}
          </ul>
        </div>
      </section>
    </div>
  );
}
