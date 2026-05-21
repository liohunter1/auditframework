import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { sha256, nextEvId } from '@/lib/hash';

export const dynamic = 'force-dynamic';

async function createEvidence(formData: FormData) {
  'use server';
  const engagementId = String(formData.get('engagementId'));
  const module = String(formData.get('module') || '01').padStart(2, '0');
  const title = String(formData.get('title') || '').trim();
  const description = String(formData.get('description') || '') || null;
  const source = String(formData.get('source') || '') || null;
  const hasPersonalData = formData.get('hasPersonalData') === 'on';
  const pseudonymised = formData.get('pseudonymised') === 'on';
  const sample = String(formData.get('sample') || '');
  if (!engagementId || !title) throw new Error('Engagement and title required');

  const count = await prisma.evidenceItem.count({ where: { engagementId, module } });
  const evId = nextEvId(module, count);

  await prisma.evidenceItem.create({
    data: {
      evId, module, title, description, source,
      hasPersonalData, pseudonymised,
      sha256: sample ? sha256(sample) : null,
      status: 'Received',
      receivedAt: new Date(),
      engagementId,
    },
  });
  revalidatePath('/evidence');
}

export default async function EvidenceIndex({ searchParams }: { searchParams: { engagement?: string } }) {
  const engagements = await prisma.engagement.findMany({ orderBy: { createdAt: 'desc' } });
  const engagementId = searchParams.engagement ?? engagements[0]?.id;

  const items = engagementId
    ? await prisma.evidenceItem.findMany({
        where: { engagementId },
        orderBy: [{ module: 'asc' }, { evId: 'asc' }],
      })
    : [];

  const requests = await prisma.evidenceRequest.findMany({ orderBy: { ref: 'asc' } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Evidence Vault</h1>

      <form action={createEvidence} className="card p-5 space-y-3">
        <div className="grid md:grid-cols-3 gap-3">
          <div>
            <label className="label">Engagement</label>
            <select name="engagementId" className="input" defaultValue={engagementId}>
              {engagements.map((e) => <option key={e.id} value={e.id}>{e.code}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Module</label>
            <select name="module" className="input">
              {['01','02','03','04','05','06','07','08','09'].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Title</label>
            <input name="title" className="input" required />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="label">Source</label>
            <input name="source" className="input" placeholder="System / interviewee / document" />
          </div>
          <div>
            <label className="label">Description</label>
            <input name="description" className="input" />
          </div>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <label className="text-sm flex items-center gap-2"><input type="checkbox" name="hasPersonalData" /> Contains personal data</label>
          <label className="text-sm flex items-center gap-2"><input type="checkbox" name="pseudonymised" /> Pseudonymised</label>
          <div className="flex-1">
            <label className="label">Sample text (for SHA-256 demo hash)</label>
            <input name="sample" className="input" placeholder="paste a small text sample to hash" />
          </div>
          <button className="btn btn-primary self-end">+ Add evidence</button>
        </div>
        <div className="text-xs text-slate-500">
          The SAOS evidence engine enforces the personal-data minimisation rule (DPA 2019 s.25). Pseudonymise before transfer where feasible.
        </div>
      </form>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Evidence items</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left px-3 py-2">EV-ID</th>
                <th className="text-left px-3 py-2">Module</th>
                <th className="text-left px-3 py-2">Title</th>
                <th className="text-left px-3 py-2">Status</th>
                <th className="text-left px-3 py-2">PII</th>
                <th className="text-left px-3 py-2">SHA-256</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id} className="border-t">
                  <td className="px-3 py-2 font-mono">{e.evId}</td>
                  <td className="px-3 py-2">{e.module}</td>
                  <td className="px-3 py-2">
                    <Link href={`/evidence/${e.id}`} className="text-brand-600 hover:underline">{e.title}</Link>
                  </td>
                  <td className="px-3 py-2"><span className="pill bg-slate-200">{e.status}</span></td>
                  <td className="px-3 py-2 text-xs">
                    {e.hasPersonalData ? (e.pseudonymised ? <span className="pill bg-green-100 text-green-700">PII pseudonymised</span> : <span className="pill bg-red-100 text-red-700">PII raw</span>) : '—'}
                  </td>
                  <td className="px-3 py-2 font-mono text-[10px] truncate max-w-[200px]">{e.sha256?.slice(0, 24) ?? '—'}</td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={6} className="text-center py-6 text-slate-500">No evidence yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Master Evidence Request List ({requests.length} items)</h2>
        <div className="overflow-x-auto max-h-[400px]">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 sticky top-0">
              <tr>
                <th className="text-left px-3 py-2">Ref</th>
                <th className="text-left px-3 py-2">Area</th>
                <th className="text-left px-3 py-2">Tag</th>
                <th className="text-left px-3 py-2">Description</th>
                <th className="text-left px-3 py-2">Owner</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2 font-mono">{r.ref}</td>
                  <td className="px-3 py-2">{r.area}</td>
                  <td className="px-3 py-2">
                    <span className={`pill ${r.tag === 'MUST' ? 'bg-red-100 text-red-700' : r.tag === 'SHOULD' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'}`}>{r.tag}</span>
                  </td>
                  <td className="px-3 py-2">{r.description}</td>
                  <td className="px-3 py-2">{r.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
