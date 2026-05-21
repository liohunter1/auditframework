import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { logTrail } from '@/lib/trail';

export const dynamic = 'force-dynamic';

function score(l: number, i: number): { score: number; band: string; cls: string } {
  const s = l * i;
  if (s >= 20) return { score: s, band: 'Critical', cls: 'bg-rose-700 text-white' };
  if (s >= 12) return { score: s, band: 'High', cls: 'bg-rose-500 text-white' };
  if (s >= 6) return { score: s, band: 'Medium', cls: 'bg-amber-500 text-white' };
  if (s >= 3) return { score: s, band: 'Low', cls: 'bg-emerald-500 text-white' };
  return { score: s, band: 'Info', cls: 'bg-slate-300 text-slate-800' };
}

async function addRisk(formData: FormData) {
  'use server';
  const user = await requireUser();
  const engagementId = String(formData.get('engagementId'));
  const eng = await prisma.engagement.findUnique({ where: { id: engagementId } });
  if (!eng) return;
  const count = await prisma.riskRegisterEntry.count({ where: { engagementId } });
  const ref = `RR-${String(count + 1).padStart(3, '0')}`;
  const r = await prisma.riskRegisterEntry.create({
    data: {
      ref, engagementId, clientId: eng.clientId,
      category: String(formData.get('category') || 'Cyber'),
      title: String(formData.get('title') || ''),
      description: String(formData.get('description') || ''),
      inherentLikelihood: Number(formData.get('iL') || 3),
      inherentImpact: Number(formData.get('iI') || 3),
      residualLikelihood: Number(formData.get('rL') || 3),
      residualImpact: Number(formData.get('rI') || 3),
      controls: String(formData.get('controls') || '') || null,
      treatment: String(formData.get('treatment') || 'Mitigate'),
      ownerRole: String(formData.get('ownerRole') || 'ICT Manager'),
      status: 'Open',
    },
  });
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'CREATE', entityType: 'Risk', entityId: r.id, engagementId, clientId: eng.clientId, details: { ref } });
  revalidatePath(`/engagements/${engagementId}/risk-register`);
}

export default async function RiskRegisterPage({ params }: { params: { id: string } }) {
  try { await requireUser(); } catch { redirect('/login'); }
  const eng = await prisma.engagement.findUnique({ where: { id: params.id }, include: { client: true } });
  if (!eng) notFound();
  const risks = await prisma.riskRegisterEntry.findMany({ where: { engagementId: params.id }, orderBy: { ref: 'asc' } });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">{eng.client?.name ?? eng.clientName} · {eng.code}</div>
        <h1 className="text-2xl font-bold">Risk Register</h1>
      </div>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Add risk</h2>
        <form action={addRisk} className="grid md:grid-cols-4 gap-3">
          <input type="hidden" name="engagementId" value={eng.id} />
          <div className="md:col-span-2"><label className="label">Title</label><input name="title" required className="input w-full" /></div>
          <div><label className="label">Category</label>
            <select name="category" className="input w-full">
              {['Cyber','Operational','Financial','Compliance','Strategic','Reputational','Third-party'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="label">Owner role</label><input name="ownerRole" defaultValue="ICT Manager" className="input w-full" /></div>
          <div className="md:col-span-4"><label className="label">Description</label><textarea name="description" rows={2} className="input w-full" /></div>
          <div><label className="label">Inherent L (1-5)</label><input name="iL" type="number" min={1} max={5} defaultValue={3} className="input w-full" /></div>
          <div><label className="label">Inherent I (1-5)</label><input name="iI" type="number" min={1} max={5} defaultValue={3} className="input w-full" /></div>
          <div><label className="label">Residual L (1-5)</label><input name="rL" type="number" min={1} max={5} defaultValue={3} className="input w-full" /></div>
          <div><label className="label">Residual I (1-5)</label><input name="rI" type="number" min={1} max={5} defaultValue={3} className="input w-full" /></div>
          <div className="md:col-span-3"><label className="label">Existing controls</label><input name="controls" className="input w-full" /></div>
          <div><label className="label">Treatment</label>
            <select name="treatment" className="input w-full">
              {['Mitigate','Accept','Transfer','Avoid'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="md:col-span-4"><button className="btn btn-primary">Add risk</button></div>
        </form>
      </section>

      <section className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-3 py-2">Ref</th>
              <th className="text-left px-3 py-2">Title</th>
              <th className="text-left px-3 py-2">Category</th>
              <th className="text-center px-3 py-2">Inherent</th>
              <th className="text-center px-3 py-2">Residual</th>
              <th className="text-left px-3 py-2">Treatment</th>
              <th className="text-left px-3 py-2">Owner</th>
              <th className="text-left px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {risks.length === 0 && <tr><td colSpan={8} className="text-center text-slate-500 py-6">No risks recorded yet.</td></tr>}
            {risks.map((r) => {
              const inh = score(r.inherentLikelihood, r.inherentImpact);
              const res = score(r.residualLikelihood, r.residualImpact);
              return (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2 font-mono text-xs">{r.ref}</td>
                  <td className="px-3 py-2">
                    <div className="font-medium">{r.title}</div>
                    <div className="text-xs text-slate-500">{r.description}</div>
                  </td>
                  <td className="px-3 py-2">{r.category}</td>
                  <td className="px-3 py-2 text-center"><span className={`pill ${inh.cls}`}>{r.inherentLikelihood}×{r.inherentImpact}={inh.score} {inh.band}</span></td>
                  <td className="px-3 py-2 text-center"><span className={`pill ${res.cls}`}>{r.residualLikelihood}×{r.residualImpact}={res.score} {res.band}</span></td>
                  <td className="px-3 py-2">{r.treatment}</td>
                  <td className="px-3 py-2 text-xs">{r.ownerRole}</td>
                  <td className="px-3 py-2">{r.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="text-xs"><Link href={`/engagements/${eng.id}`} className="text-brand-700 hover:underline">← Back to engagement</Link></div>
    </div>
  );
}
