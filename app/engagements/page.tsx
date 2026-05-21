import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function EngagementsList() {
  const items = await prisma.engagement.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { findings: true, evidence: true } } },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Engagements</h1>
        <Link href="/engagements/new" className="btn btn-primary">+ New Engagement</Link>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="text-left px-3 py-2">Code</th>
              <th className="text-left px-3 py-2">Client</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="text-left px-3 py-2">Period</th>
              <th className="text-right px-3 py-2">Evidence</th>
              <th className="text-right px-3 py-2">Findings</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id} className="border-t hover:bg-slate-50">
                <td className="px-3 py-2 font-medium">{e.code}</td>
                <td className="px-3 py-2">{e.clientName}</td>
                <td className="px-3 py-2"><span className="pill bg-brand-100 text-brand-700">{e.status}</span></td>
                <td className="px-3 py-2 text-slate-600 text-xs">
                  {new Date(e.periodStart).toLocaleDateString()} → {new Date(e.periodEnd).toLocaleDateString()}
                </td>
                <td className="px-3 py-2 text-right">{e._count.evidence}</td>
                <td className="px-3 py-2 text-right">{e._count.findings}</td>
                <td className="px-3 py-2 text-right">
                  <Link href={`/engagements/${e.id}`} className="text-brand-600 hover:underline">Open</Link>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={7} className="text-center py-6 text-slate-500">No engagements yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
