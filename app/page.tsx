import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { severity, severityClass } from '@/lib/severity';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const [engagements, findings, evidence, remediations] = await Promise.all([
    prisma.engagement.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.finding.findMany({ include: { engagement: true } }),
    prisma.evidenceItem.findMany(),
    prisma.remediationAction.findMany(),
  ]);

  const sevCounts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
  for (const f of findings) {
    const { sev } = severity(f.likelihood, f.impact, f.sensitiveOverlay);
    sevCounts[sev]++;
  }

  const evReceived = evidence.filter((e) => e.status !== 'Open').length;

  const remOpen = remediations.filter((r) => r.status !== 'Closed' && r.status !== 'RiskAccepted').length;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat label="Engagements" value={engagements.length} href="/engagements" />
        <Stat label="Findings (open)" value={findings.filter((f) => f.status !== 'Closed').length} href="/findings" />
        <Stat label="Evidence received" value={`${evReceived}/${evidence.length}`} href="/evidence" />
        <Stat label="Remediation open" value={remOpen} href="/remediation" />
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Findings by severity</h2>
        <div className="flex flex-wrap gap-2">
          {(['Critical', 'High', 'Medium', 'Low', 'Info'] as const).map((s) => (
            <span key={s} className={`pill ${severityClass(s)}`}>
              {s}: {sevCounts[s] ?? 0}
            </span>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Recent engagements</h2>
        {engagements.length === 0 ? (
          <p className="text-sm text-slate-500">
            No engagements yet. <Link className="text-brand-600 underline" href="/engagements/new">Create one</Link>.
          </p>
        ) : (
          <ul className="divide-y">
            {engagements.slice(0, 5).map((e) => (
              <li key={e.id} className="py-3 flex justify-between">
                <div>
                  <Link href={`/engagements/${e.id}`} className="font-medium text-brand-700 hover:underline">{e.code}</Link>
                  <div className="text-xs text-slate-500">{e.clientName} · {e.status}</div>
                </div>
                <div className="text-xs text-slate-500">
                  {new Date(e.periodStart).toLocaleDateString()} → {new Date(e.periodEnd).toLocaleDateString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-2">Operating principles</h2>
        <ul className="text-sm text-slate-700 list-disc ml-5 space-y-1">
          <li>Research-first: every finding cited to an authority (DPA, SASRA, ISO, NIST, COBIT, CIS, OWASP).</li>
          <li>DPA enforcement: minimisation, pseudonymisation, breach (s.43) escalation.</li>
          <li>CCCCRROD finding format with retest method and EV-IDs.</li>
          <li>5×5 severity model with sensitive-data overlay; SLA Critical 7d / High 30d / Medium 90d / Low 180d.</li>
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: React.ReactNode; href: string }) {
  return (
    <Link href={href} className="card p-4 hover:shadow-md transition">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
    </Link>
  );
}
