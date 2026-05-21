import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';
import { severity, severityClass, SLA_DAYS } from '@/lib/severity';

export const dynamic = 'force-dynamic';

async function setStatus(formData: FormData) {
  'use server';
  const id = String(formData.get('id'));
  const status = String(formData.get('status'));
  const managementResponse = String(formData.get('managementResponse') || '') || null;
  await prisma.finding.update({
    where: { id }, data: { status, managementResponse },
  });
  revalidatePath(`/findings/${id}`);
}

export default async function FindingDetail({ params }: { params: { id: string } }) {
  const f = await prisma.finding.findUnique({
    where: { id: params.id },
    include: {
      engagement: true,
      evidence: { include: { evidence: true } },
      remediations: true,
    },
  });
  if (!f) notFound();
  const { sev, score } = severity(f.likelihood, f.impact, f.sensitiveOverlay);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/findings" className="text-sm text-brand-600">← Findings</Link>
        <h1 className="text-2xl font-bold mt-1">{f.ref} — {f.title}</h1>
        <div className="text-sm text-slate-600">
          Engagement {f.engagement.code} · Module {f.module} · Owner {f.owner}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className={`pill ${severityClass(sev)}`}>Severity {sev} ({score})</span>
          <span className="pill bg-slate-200">L={f.likelihood} I={f.impact}{f.sensitiveOverlay ? ' +sensitive' : ''}</span>
          <span className="pill bg-slate-200">SLA {SLA_DAYS[sev]}d</span>
          {f.cvss != null && <span className="pill bg-slate-200">CVSS {f.cvss}</span>}
          <span className="pill bg-brand-100 text-brand-700">Status: {f.status}</span>
        </div>
      </div>

      <section className="grid md:grid-cols-2 gap-4">
        <Box title="Condition" body={f.condition} />
        <Box title="Criteria" body={f.criteria} />
        <Box title="Cause" body={f.cause} />
        <Box title="Consequence" body={f.consequence} />
        <Box title="Recommendation" body={f.recommendation} />
        <Box title="Retest method" body={f.retestMethod ?? '—'} />
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Linked evidence</h2>
        {f.evidence.length === 0 ? <p className="text-sm text-slate-500">None.</p> :
          <ul className="text-sm list-disc ml-5">
            {f.evidence.map((fe) => (
              <li key={fe.evidenceId}>
                <Link href={`/evidence/${fe.evidenceId}`} className="text-brand-600 hover:underline">
                  {fe.evidence.evId} — {fe.evidence.title}
                </Link>
              </li>
            ))}
          </ul>}
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Remediation actions</h2>
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr>
            <th className="text-left px-3 py-2">Action</th>
            <th className="text-left px-3 py-2">Owner</th>
            <th className="text-left px-3 py-2">Target</th>
            <th className="text-left px-3 py-2">Status</th>
          </tr></thead>
          <tbody>
            {f.remediations.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{r.action}</td>
                <td className="px-3 py-2">{r.owner}</td>
                <td className="px-3 py-2 text-xs">{r.targetDate ? new Date(r.targetDate).toLocaleDateString() : '—'}</td>
                <td className="px-3 py-2">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Status & management response</h2>
        <form action={setStatus} className="space-y-3">
          <input type="hidden" name="id" value={f.id} />
          <div>
            <label className="label">Status</label>
            <select name="status" defaultValue={f.status} className="input md:w-64">
              {['Open','InProgress','AwaitingRetest','Closed','RiskAccepted'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Management response</label>
            <textarea name="managementResponse" className="input min-h-[100px]" defaultValue={f.managementResponse ?? ''} />
          </div>
          <button className="btn btn-primary">Save</button>
        </form>
      </section>
    </div>
  );
}

function Box({ title, body }: { title: string; body: string | null }) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase font-semibold text-slate-500 mb-1">{title}</div>
      <div className="text-sm whitespace-pre-wrap">{body || '—'}</div>
    </div>
  );
}
