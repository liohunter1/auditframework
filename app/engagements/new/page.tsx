import { prisma } from '@/lib/prisma';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { requireUser, canCreateEngagement } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { instantiateWorkflow } from '@/lib/workflow';

export const dynamic = 'force-dynamic';

async function create(formData: FormData) {
  'use server';
  const user = await requireUser();
  if (!canCreateEngagement(user.role)) throw new Error('FORBIDDEN');

  const code = String(formData.get('code') || '').trim().toUpperCase();
  const clientId = String(formData.get('clientId') || '');
  const templateId = String(formData.get('templateId') || '');
  const periodStart = new Date(String(formData.get('periodStart')));
  const periodEnd = new Date(String(formData.get('periodEnd')));
  const scope = String(formData.get('scope') || '').trim() || null;
  const objectives = String(formData.get('objectives') || '').trim() || null;
  const partner = String(formData.get('partner') || '').trim() || null;
  const manager = String(formData.get('manager') || '').trim() || null;

  if (!code) throw new Error('Engagement code is required');
  if (!clientId) throw new Error('Client is required');
  if (!templateId) throw new Error('Workflow template is required');

  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) throw new Error('Client not found');

  const eng = await prisma.engagement.create({
    data: {
      code, clientId, clientName: client.name, templateId,
      scope, objectives, periodStart, periodEnd,
      status: 'Planning', partner, manager,
    },
  });

  const modules = [
    ['01', 'Engagement Setup'],
    ['02', 'Legal & Regulatory Mapping'],
    ['03', 'Governance & ITGC'],
    ['04', 'Technical Testing'],
    ['05', 'ERP / Core Banking Data Integrity'],
    ['06', 'DR / Backup / Resilience'],
    ['07', 'Evidence & Working Papers'],
    ['08', 'Reporting & Remediation'],
    ['09', 'Retest & Closure'],
  ];
  await prisma.moduleSignoff.createMany({
    data: modules.map(([m, d]) => ({ engagementId: eng.id, module: m, deliverable: d })),
  });

  await instantiateWorkflow(eng.id, templateId);
  await logTrail({
    userId: user.id, actorEmail: user.email, action: 'CREATE',
    entityType: 'Engagement', entityId: eng.id, clientId, engagementId: eng.id,
    details: { code, templateId },
  });

  redirect(`/engagements/${eng.id}`);
}

export default async function NewEngagement() {
  let user;
  try { user = await requireUser(); } catch { redirect('/login'); }
  if (!canCreateEngagement(user.role)) redirect('/engagements');

  const [clients, templates] = await Promise.all([
    prisma.client.findMany({ orderBy: { name: 'asc' } }),
    prisma.workflowTemplate.findMany({ include: { auditType: true }, orderBy: { code: 'asc' } }),
  ]);

  if (clients.length === 0) {
    return (
      <div className="max-w-xl space-y-3">
        <h1 className="text-2xl font-bold">New engagement</h1>
        <div className="card p-5 text-sm">
          You must create a <Link className="text-brand-700 underline" href="/clients">client</Link> first — every engagement is scoped to one client.
        </div>
      </div>
    );
  }

  const today = new Date();
  const start = today.toISOString().slice(0, 10);
  const end = new Date(today.getTime() + 90 * 86400000).toISOString().slice(0, 10);

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">New engagement</h1>
      <form action={create} className="card p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="label">Client</label>
            <select name="clientId" required className="input w-full">
              {clients.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Audit type / workflow template</label>
            <select name="templateId" required className="input w-full">
              {templates.map((t) => <option key={t.id} value={t.id}>{t.auditType.name} — {t.code}</option>)}
            </select>
          </div>
          <div><label className="label">Engagement code</label><input name="code" required className="input w-full" placeholder="ENG-XXX-2026" /></div>
          <div></div>
          <div><label className="label">Period start</label><input type="date" name="periodStart" required defaultValue={start} className="input w-full" /></div>
          <div><label className="label">Period end</label><input type="date" name="periodEnd" required defaultValue={end} className="input w-full" /></div>
          <div><label className="label">Engagement Partner</label><input name="partner" className="input w-full" /></div>
          <div><label className="label">Audit Manager</label><input name="manager" className="input w-full" /></div>
        </div>
        <div><label className="label">Scope statement</label><textarea name="scope" rows={3} className="input w-full" /></div>
        <div><label className="label">Objectives</label><textarea name="objectives" rows={3} className="input w-full" /></div>
        <div className="flex gap-2 justify-end">
          <Link href="/engagements" className="btn btn-ghost">Cancel</Link>
          <button className="btn btn-primary">Create engagement &amp; instantiate workflow</button>
        </div>
      </form>
    </div>
  );
}
