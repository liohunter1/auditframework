import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Crosswalk() {
  const rows = await prisma.crosswalkEntry.findMany({ orderBy: { category: 'asc' } });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Framework Crosswalk (15 control domains)</h1>
        <p className="text-sm text-slate-600">DPA · SASRA · CMCA · ISO 27001/27701/22301 · NIST CSF/800-53 · COBIT · CIS v8 · OWASP</p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-2 py-2">#</th>
              <th className="text-left px-2 py-2">Domain</th>
              <th className="text-left px-2 py-2">DPA / ODPC</th>
              <th className="text-left px-2 py-2">SASRA</th>
              <th className="text-left px-2 py-2">CMCA</th>
              <th className="text-left px-2 py-2">ISO 27001</th>
              <th className="text-left px-2 py-2">ISO 27701</th>
              <th className="text-left px-2 py-2">ISO 22301</th>
              <th className="text-left px-2 py-2">NIST CSF</th>
              <th className="text-left px-2 py-2">NIST 800-53</th>
              <th className="text-left px-2 py-2">COBIT</th>
              <th className="text-left px-2 py-2">CIS v8</th>
              <th className="text-left px-2 py-2">OWASP</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t align-top">
                <td className="px-2 py-1.5 font-mono">{r.category}</td>
                <td className="px-2 py-1.5 font-medium">{r.domain}</td>
                <td className="px-2 py-1.5">{r.dpa ?? '—'}</td>
                <td className="px-2 py-1.5">{r.sasra ?? '—'}</td>
                <td className="px-2 py-1.5">{r.cmca ?? '—'}</td>
                <td className="px-2 py-1.5">{r.iso27001 ?? '—'}</td>
                <td className="px-2 py-1.5">{r.iso27701 ?? '—'}</td>
                <td className="px-2 py-1.5">{r.iso22301 ?? '—'}</td>
                <td className="px-2 py-1.5">{r.csf ?? '—'}</td>
                <td className="px-2 py-1.5">{r.nist80053 ?? '—'}</td>
                <td className="px-2 py-1.5">{r.cobit ?? '—'}</td>
                <td className="px-2 py-1.5">{r.cis ?? '—'}</td>
                <td className="px-2 py-1.5">{r.owasp ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
