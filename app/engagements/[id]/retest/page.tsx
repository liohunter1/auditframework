import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { logTrail } from '@/lib/trail';

export const dynamic = 'force-dynamic';

async function addRetest(formData: FormData) {
  'use server';
  const user = await requireUser();
  const engagementId = String(formData.get('engagementId'));
  const findingId = String(formData.get('findingId'));
  const result = String(formData.get('result'));
  const r = await prisma.retestResult.create({
    data: {
      engagementId, findingId,
      performedBy: user.email,
      method: String(formData.get('method') || ''),
      result,
      evidenceRef: String(formData.get('evidenceRef') || '') || null,
      notes: String(formData.get('notes') || '') || null,
    },
  });
  if (result === 'Pass') {
    await prisma.finding.update({ where: { id: findingId }, data: { status: 'Closed' } });
  }
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'UPDATE', entityType: 'Retest', entityId: r.id, engagementId, details: { findingId, result } });
  revalidatePath(`/engagements/${engagementId}/retest`);
}

export default async function RetestPage({ params }: { params: { id: string } }) {
  try { await requireUser(); } catch { redirect('/login'); }
  const eng = await prisma.engagement.findUnique({
    where: { id: params.id },
    include: { findings: { include: { retests: { orderBy: { performedAt: 'desc' } } }, orderBy: { ref: 'asc' } } },
  });
  if (!eng) notFound();

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">{eng.clientName} · {eng.code}</div>
        <h1 className="text-2xl font-bold">Retest</h1>
        <p className="text-sm text-slate-600">Validate remediation by re-executing the documented retest method on each finding.</p>
      </div>

      {eng.findings.length === 0 && <p className="text-slate-500 text-sm">No findings to retest yet.</p>}
      {eng.findings.map((f) => (
        <section key={f.id} className="card p-5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-mono text-slate-500">{f.ref} · {f.status}</div>
              <h2 className="font-semibold">{f.title}</h2>
              <p className="text-xs text-slate-600 mt-1">Retest method: {f.retestMethod ?? <span className="italic">none defined</span>}</p>
            </div>
          </div>

          {f.retests.length > 0 && (
            <div className="mt-3 text-xs">
              <div className="font-semibold text-slate-700 mb-1">Retest history</div>
              <ul className="space-y-1">
                {f.retests.map((rt) => (
                  <li key={rt.id} className="border-l-2 pl-2 border-slate-300">
                    <span className={`pill ${rt.result === 'Pass' ? 'bg-emerald-100 text-emerald-800' : rt.result === 'Fail' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{rt.result}</span>
                    <span className="ml-2 text-slate-700">{rt.method}</span>
                    <span className="ml-2 text-slate-500">by {rt.performedBy} · {new Date(rt.performedAt).toLocaleDateString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form action={addRetest} className="grid md:grid-cols-5 gap-2 mt-3 items-end">
            <input type="hidden" name="engagementId" value={eng.id} />
            <input type="hidden" name="findingId" value={f.id} />
            <div className="md:col-span-2"><label className="label">Method executed</label><input name="method" required className="input w-full" /></div>
            <div><label className="label">Result</label>
              <select name="result" required className="input w-full">
                <option>Pass</option><option>Fail</option><option>Partial</option>
              </select>
            </div>
            <div><label className="label">Evidence ref</label><input name="evidenceRef" className="input w-full" /></div>
            <div><button className="btn btn-primary">Record</button></div>
            <div className="md:col-span-5"><label className="label">Notes</label><input name="notes" className="input w-full" /></div>
          </form>
        </section>
      ))}

      <div className="text-xs"><Link href={`/engagements/${eng.id}`} className="text-brand-700 hover:underline">← Back to engagement</Link></div>
    </div>
  );
}
