import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { severity, severityClass, type Sev } from '@/lib/severity';

export const dynamic = 'force-dynamic';

export default async function Risks() {
  const findings = await prisma.finding.findMany({ where: { status: { not: 'Closed' } } });

  // grid[impact][likelihood] -> findings
  const grid: Record<number, Record<number, typeof findings>> = {};
  for (let i = 1; i <= 5; i++) { grid[i] = {}; for (let l = 1; l <= 5; l++) grid[i][l] = []; }
  for (const f of findings) {
    const effImpact = Math.min(5, f.impact + (f.sensitiveOverlay ? 1 : 0));
    grid[effImpact][f.likelihood].push(f);
  }

  function cellSev(l: number, i: number): Sev {
    return severity(l, i, false).sev;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Risk Register — 5×5 Heatmap</h1>
        <p className="text-sm text-slate-600">Sensitive personal data overlay applied to impact axis (DPA 2019).</p>
      </div>
      <div className="card p-5 overflow-x-auto">
        <table className="border-collapse">
          <thead>
            <tr>
              <th></th>
              {[1,2,3,4,5].map((l) => <th key={l} className="px-3 py-2 text-xs">L={l}</th>)}
            </tr>
          </thead>
          <tbody>
            {[5,4,3,2,1].map((i) => (
              <tr key={i}>
                <th className="px-2 text-xs text-right">I={i}</th>
                {[1,2,3,4,5].map((l) => {
                  const cell = grid[i][l];
                  const sev = cellSev(l, i);
                  return (
                    <td key={l} className={`align-top w-32 h-24 border border-white p-1 ${severityClass(sev)}`}>
                      <div className="text-[10px] font-bold uppercase opacity-70 mb-1">{sev}</div>
                      <div className="text-xs space-y-0.5">
                        {cell.map((f) => (
                          <Link key={f.id} href={`/findings/${f.id}`} className="block underline truncate" title={f.title}>{f.ref}</Link>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {(['Critical','High','Medium','Low','Info'] as Sev[]).map((s) => (
            <span key={s} className={`pill ${severityClass(s)}`}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
