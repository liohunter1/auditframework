import { prisma } from '@/lib/prisma';
import { redirect, notFound } from 'next/navigation';
import { requireUser, canCreateEngagement } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { instantiateWorkflow } from '@/lib/workflow';

export const dynamic = 'force-dynamic';

async function createEngagement(formData: FormData) {
  'use server';
  const user = await requireUser();
  if (!canCreateEngagement(user.role)) throw new Error('FORBIDDEN');
  const clientId = String(formData.get('clientId'));
  const code = String(formData.get('code') || '').trim().toUpperCase();
  const templateId = String(formData.get('templateId'));
  const periodStart = new Date(String(formData.get('periodStart')));
  const periodEnd = new Date(String(formData.get('periodEnd')));
  const scope = String(formData.get('scope') || '').trim() || null;
  const objectives = String(formData.get('objectives') || '').trim() || null;
  const partner = String(formData.get('partner') || '').trim() || null;
  const manager = String(formData.get('manager') || '').trim() || null;

  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) throw new Error('Client not found');

  const eng = await prisma.engagement.create({
    data: {
      code, clientId, clientName: client.name, templateId, scope, objectives,
      periodStart, periodEnd, status: 'Planning', partner, manager,
    },
  });
  await instantiateWorkflow(eng.id, templateId);
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'CREATE', entityType: 'Engagement', entityId: eng.id, clientId, engagementId: eng.id, details: { code, templateId } });
  redirect(`/engagements/${eng.id}/workflow`);
}

export default async function NewEngagementPage({ params }: { params: { id: string } }) {
  let user;
  try { user = await requireUser(); } catch { redirect('/login'); }
  if (!canCreateEngagement(user.role)) redirect(`/clients/${params.id}`);
  const client = await prisma.client.findFirst({ where: { OR: [{ id: params.id }, { code: params.id }] } });
  if (!client) notFound();
  const templates = await prisma.workflowTemplate.findMany({ include: { auditType: true }, orderBy: { code: 'asc' } });

  const today = new Date();
  const start = today.toISOString().slice(0, 10);
  const end = new Date(today.getTime() + 90 * 86400000).toISOString().slice(0, 10);
  const suggestedCode = `ENG-${client.code.replace(/^CLT-/, '')}-${today.getFullYear()}`;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <div className="text-xs text-slate-500 font-mono">{client.code}</div>
        <h1 className="text-2xl font-bold">New engagement for {client.name}</h1>
      </div>
      <form action={createEngagement} className="card p-5 space-y-4">
        <input type="hidden" name="clientId" value={client.id} />
        <div className="grid md:grid-cols-2 gap-3">
          <div><label className="label">Engagement code</label><input name="code" defaultValue={suggestedCode} required className="input w-full" /></div>
          <div>
            <label className="label">Audit type / workflow template</label>
            <select name="templateId" required className="input w-full">
              {templates.map((t) => <option key={t.id} value={t.id}>{t.auditType.name} — {t.code}</option>)}
            </select>
          </div>
          <div><label className="label">Period start</label><input name="periodStart" type="date" required defaultValue={start} className="input w-full" /></div>
          <div><label className="label">Period end</label><input name="periodEnd" type="date" required defaultValue={end} className="input w-full" /></div>
          <div><label className="label">Engagement Partner</label><input name="partner" className="input w-full" /></div>
          <div><label className="label">Audit Manager</label><input name="manager" className="input w-full" /></div>
        </div>
        <div><label className="label">Scope statement</label><textarea name="scope" rows={3} className="input w-full" /></div>
        <div><label className="label">Objectives</label><textarea name="objectives" rows={3} className="input w-full" /></div>
        <button className="btn btn-primary">Create engagement &amp; instantiate workflow</button>
      </form>
    </div>
  );
}
