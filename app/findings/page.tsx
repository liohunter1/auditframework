import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { severity, severityClass, SLA_DAYS } from '@/lib/severity';

export const dynamic = 'force-dynamic';

export default async function FindingsList({ searchParams }: { searchParams: { engagement?: string } }) {
  const where = searchParams.engagement ? { engagementId: searchParams.engagement } : {};
  const items = await prisma.finding.findMany({
    where, orderBy: { createdAt: 'desc' },
    include: { engagement: true, evidence: true, remediations: true },
  });
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Findings</h1>
        <Link href="/findings/new" className="btn btn-primary">+ New Finding</Link>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-3 py-2">Ref</th>
              <th className="text-left px-3 py-2">Title</th>
              <th className="text-left px-3 py-2">Severity</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="text-left px-3 py-2">SLA</th>
              <th className="text-left px-3 py-2">Engagement</th>
            </tr>
          </thead>
          <tbody>
            {items.map((f) => {
              const { sev, score } = severity(f.likelihood, f.impact, f.sensitiveOverlay);
              return (
                <tr key={f.id} className="border-t hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono">{f.ref}</td>
                  <td className="px-3 py-2">
                    <Link href={`/findings/${f.id}`} className="text-brand-600 hover:underline">{f.title}</Link>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`pill ${severityClass(sev)}`}>{sev} ({score})</span>
                  </td>
                  <td className="px-3 py-2">{f.status}</td>
                  <td className="px-3 py-2">{SLA_DAYS[sev]}d</td>
                  <td className="px-3 py-2 text-xs text-slate-600">{f.engagement.code}</td>
                </tr>
              );
            })}
            {items.length === 0 && <tr><td colSpan={6} className="text-center py-6 text-slate-500">No findings.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
