import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

async function addCustody(formData: FormData) {
  'use server';
  const evidenceId = String(formData.get('evidenceId'));
  const engagementId = String(formData.get('engagementId'));
  const action = String(formData.get('action'));
  const fromActor = String(formData.get('fromActor') || '').trim();
  const toActor = String(formData.get('toActor') || '').trim();
  const location = String(formData.get('location') || '') || null;
  const witness = String(formData.get('witness') || '') || null;
  const notes = String(formData.get('notes') || '') || null;
  const hashVerified = formData.get('hashVerified') === 'on';
  if (!fromActor || !toActor) throw new Error('From/To actor required');
  await prisma.custodyEvent.create({
    data: { evidenceId, engagementId, action, fromActor, toActor, location, witness, notes, hashVerified },
  });
  revalidatePath(`/evidence/${evidenceId}`);
}

export default async function EvidenceDetail({ params }: { params: { id: string } }) {
  const ev = await prisma.evidenceItem.findUnique({
    where: { id: params.id },
    include: { engagement: true, custody: { orderBy: { occurredAt: 'desc' } }, findings: { include: { finding: true } } },
  });
  if (!ev) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/evidence" className="text-sm text-brand-600">← Back to Evidence</Link>
        <h1 className="text-2xl font-bold mt-1">{ev.evId} — {ev.title}</h1>
        <div className="text-sm text-slate-600">
          Engagement {ev.engagement.code} · Module {ev.module} · Status {ev.status}
        </div>
      </div>

      <section className="card p-5 grid md:grid-cols-2 gap-4 text-sm">
        <Field label="Description" value={ev.description ?? '—'} />
        <Field label="Source" value={ev.source ?? '—'} />
        <Field label="Personal data" value={ev.hasPersonalData ? 'Yes' : 'No'} />
        <Field label="Pseudonymised" value={ev.pseudonymised ? 'Yes' : 'No'} />
        <Field label="SHA-256" value={ev.sha256 ?? '—'} mono />
        <Field label="Received at" value={ev.receivedAt ? new Date(ev.receivedAt).toLocaleString() : '—'} />
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Chain of custody</h2>
        <form action={addCustody} className="grid md:grid-cols-7 gap-2 mb-4">
          <input type="hidden" name="evidenceId" value={ev.id} />
          <input type="hidden" name="engagementId" value={ev.engagementId} />
          <select name="action" className="input">
            {['Collected','Transferred','Stored','Accessed','Returned','Destroyed'].map((a) => <option key={a}>{a}</option>)}
          </select>
          <input name="fromActor" className="input" placeholder="From" required />
          <input name="toActor" className="input" placeholder="To" required />
          <input name="location" className="input" placeholder="Location" />
          <input name="witness" className="input" placeholder="Witness" />
          <input name="notes" className="input md:col-span-2" placeholder="Notes" />
          <label className="text-xs flex items-center gap-1"><input type="checkbox" name="hashVerified" /> Hash ✓</label>
          <button className="btn btn-primary md:col-span-7 justify-self-end">+ Add event</button>
        </form>
        <ol className="relative border-l border-slate-200 ml-3 space-y-3">
          {ev.custody.map((c) => (
            <li key={c.id} className="ml-4">
              <div className="absolute -left-1.5 w-3 h-3 rounded-full bg-brand-500 border border-white"></div>
              <div className="text-sm">
                <span className="font-semibold">{c.action}</span> by <span className="text-brand-700">{c.fromActor}</span> → <span className="text-brand-700">{c.toActor}</span>
                {c.location && <> at <em>{c.location}</em></>}
                {c.hashVerified && <span className="pill bg-green-100 text-green-700 ml-2">hash ✓</span>}
              </div>
              <div className="text-xs text-slate-500">{new Date(c.occurredAt).toLocaleString()}{c.witness ? ` · witness: ${c.witness}` : ''}</div>
              {c.notes && <div className="text-xs italic text-slate-600 mt-1">{c.notes}</div>}
            </li>
          ))}
          {ev.custody.length === 0 && <li className="text-sm text-slate-500 ml-4">No custody events.</li>}
        </ol>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold mb-3">Linked findings</h2>
        {ev.findings.length === 0 ? <p className="text-sm text-slate-500">None.</p> :
          <ul className="text-sm list-disc ml-5">
            {ev.findings.map((fe) => (
              <li key={fe.findingId}>
                <Link href={`/findings/${fe.findingId}`} className="text-brand-600 hover:underline">
                  {fe.finding.ref} — {fe.finding.title}
                </Link>
              </li>
            ))}
          </ul>}
      </section>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className={mono ? 'font-mono text-xs break-all' : ''}>{value}</div>
    </div>
  );
}
