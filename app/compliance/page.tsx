import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Compliance() {
  const rows = await prisma.crosswalkEntry.findMany({ where: { dpa: { not: null } }, orderBy: { category: 'asc' } });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">DPA / SASRA / CMCA Compliance Matrix</h1>
        <p className="text-sm text-slate-600">
          Drawn from the Framework Crosswalk appendix. Statutory clause numbers tagged [VERIFY] in the source markdown should be confirmed against current Kenya Law gazettes.
        </p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-3 py-2">#</th>
              <th className="text-left px-3 py-2">Control Domain</th>
              <th className="text-left px-3 py-2">DPA 2019 / ODPC</th>
              <th className="text-left px-3 py-2">SASRA</th>
              <th className="text-left px-3 py-2">CMCA / POCAMLA</th>
              <th className="text-left px-3 py-2">ISO 27001</th>
              <th className="text-left px-3 py-2">NIST CSF</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t align-top">
                <td className="px-3 py-2">{r.category}</td>
                <td className="px-3 py-2 font-medium">{r.domain}</td>
                <td className="px-3 py-2 text-xs">{r.dpa ?? '—'}</td>
                <td className="px-3 py-2 text-xs">{r.sasra ?? '—'}</td>
                <td className="px-3 py-2 text-xs">{r.cmca ?? '—'}</td>
                <td className="px-3 py-2 text-xs">{r.iso27001 ?? '—'}</td>
                <td className="px-3 py-2 text-xs">{r.csf ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
