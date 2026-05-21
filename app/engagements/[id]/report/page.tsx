import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const TYPES = [
  { id: 'Executive', label: 'Executive Summary' },
  { id: 'Technical', label: 'Technical Findings (CCCCRROD)' },
  { id: 'Risk', label: 'Risk Register' },
  { id: 'Compliance', label: 'Compliance & Regulatory Mapping' },
  { id: 'Remediation', label: 'Remediation Roadmap' },
  { id: 'EvidenceIndex', label: 'Evidence Index' },
  { id: 'Board', label: 'Board Pack' },
  { id: 'Regulatory', label: 'Regulatory Submission' },
];

export default async function ReportsPage({ params }: { params: { id: string } }) {
  try { await requireUser(); } catch { redirect('/login'); }
  const eng = await prisma.engagement.findUnique({ where: { id: params.id }, include: { client: true } });
  if (!eng) notFound();

  const base = `/api/engagements/${eng.id}/export`;
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">{eng.client?.name ?? eng.clientName}</div>
        <h1 className="text-2xl font-bold">{eng.code} · Reports & Exports</h1>
      </div>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Reports (HTML — open or print to PDF)</h2>
        <div className="grid md:grid-cols-2 gap-2">
          {TYPES.map((t) => (
            <a key={t.id} href={`${base}/report.html?type=${t.id}`} target="_blank" rel="noreferrer" className="card p-3 hover:border-brand-500 border">
              <div className="font-medium">{t.label}</div>
              <div className="text-xs text-slate-500">Open in new tab → File → Print → Save as PDF</div>
            </a>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Data exports</h2>
        <div className="grid md:grid-cols-3 gap-2">
          <a className="btn btn-ghost" href={`${base}/findings.csv`}>Findings (CSV)</a>
          <a className="btn btn-ghost" href={`${base}/evidence.csv`}>Evidence (CSV)</a>
          <a className="btn btn-ghost" href={`${base}/risks.csv`}>Risks (CSV)</a>
          <a className="btn btn-ghost" href={`${base}/remediation.csv`}>Remediation (CSV)</a>
          <a className="btn btn-ghost" href={`${base}/json`}>Full engagement (JSON)</a>
        </div>
      </section>

      <div className="text-xs"><Link href={`/engagements/${eng.id}`} className="text-brand-700 hover:underline">← Back to engagement</Link></div>
    </div>
  );
}
