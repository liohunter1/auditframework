import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser, canCreateEngagement } from '@/lib/auth';
import { workflowProgress, instantiateWorkflow } from '@/lib/workflow';
import { logTrail } from '@/lib/trail';

export const dynamic = 'force-dynamic';

async function assignTemplate(formData: FormData) {
  'use server';
  const user = await requireUser();
  if (!canCreateEngagement(user.role)) throw new Error('FORBIDDEN');
  const engagementId = String(formData.get('engagementId'));
  const templateId = String(formData.get('templateId'));
  if (!engagementId || !templateId) return;
  await instantiateWorkflow(engagementId, templateId);
  await logTrail({
    userId: user.id, actorEmail: user.email, action: 'UPDATE',
    entityType: 'Engagement', entityId: engagementId, engagementId,
    details: { assignedTemplate: templateId },
  });
  revalidatePath(`/engagements/${engagementId}/workflow`);
  revalidatePath(`/engagements/${engagementId}`);
}

const STATUSES = ['Pending', 'InProgress', 'InReview', 'Blocked', 'Complete', 'Skipped'] as const;

const statusClass: Record<string, string> = {
  Pending: 'bg-slate-100 text-slate-700 border-slate-300',
  InProgress: 'bg-blue-100 text-blue-800 border-blue-300',
  InReview: 'bg-amber-100 text-amber-800 border-amber-300',
  Blocked: 'bg-rose-100 text-rose-800 border-rose-300',
  Complete: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Skipped: 'bg-slate-200 text-slate-500 border-slate-300',
};

export default async function WorkflowPage({ params }: { params: { id: string } }) {
  let user;
  try { user = await requireUser(); } catch { redirect('/login'); }
  const eng = await prisma.engagement.findUnique({
    where: { id: params.id },
    include: {
      client: true,
      template: true,
      steps: { include: { step: true }, orderBy: { order: 'asc' } },
    },
  });
  if (!eng) notFound();

  const prog = await workflowProgress(eng.id);
  const needsTemplate = !eng.templateId || eng.steps.length === 0;
  const templates = needsTemplate
    ? await prisma.workflowTemplate.findMany({ include: { auditType: true }, orderBy: { code: 'asc' } })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-slate-500">{eng.client?.name ?? eng.clientName}</div>
          <h1 className="text-2xl font-bold">{eng.code} · Workflow</h1>
          <div className="text-sm text-slate-600">{eng.template?.name ?? 'No workflow assigned'}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Progress</div>
          <div className="text-2xl font-bold">{prog.pct}%</div>
          <div className="text-xs text-slate-500">{prog.done}/{prog.total} steps</div>
        </div>
      </div>

      {needsTemplate && (
        <section className="card p-5 border-l-4 border-amber-500">
          <div className="text-xs uppercase text-amber-700 font-semibold">Workflow not instantiated</div>
          <div className="text-sm text-slate-700 mt-1">
            This engagement has no workflow steps yet. Pick an audit template below to instantiate the full step list, checklists, and dependencies.
          </div>
          {canCreateEngagement(user.role) ? (
            <form action={assignTemplate} className="mt-3 flex flex-wrap gap-2 items-end">
              <input type="hidden" name="engagementId" value={eng.id} />
              <div>
                <label className="label">Workflow template</label>
                <select name="templateId" required className="input min-w-[320px]">
                  {templates.map((t) => <option key={t.id} value={t.id}>{t.auditType.name} — {t.code}</option>)}
                </select>
              </div>
              <button className="btn btn-primary">Instantiate workflow</button>
            </form>
          ) : (
            <div className="mt-2 text-xs text-slate-500">Only Admin / Partner / Manager can assign a template.</div>
          )}
        </section>
      )}

      <section className="card p-4">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h2 className="font-semibold">All workflow steps ({eng.steps.length})</h2>
            <div className="text-xs text-slate-500">Sequential view — every step in this engagement, in execution order.</div>
          </div>
          <div className="text-xs text-slate-500">Template: <span className="font-mono">{eng.template?.code ?? '—'}</span></div>
        </div>
        {eng.steps.length === 0 ? (
          <div className="text-sm text-slate-500">No steps yet. Instantiate a workflow template above.</div>
        ) : (
          <ol className="divide-y">
            {eng.steps.map((s) => (
              <li key={s.id} className="py-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="text-xs font-mono text-slate-400 w-6 text-right">{s.order}</div>
                  <div className="text-xs font-mono text-slate-500 w-20">{s.step.code}</div>
                  <Link href={`/engagements/${eng.id}/steps/${s.id}`} className="text-sm font-medium text-brand-700 hover:underline truncate">
                    {s.step.title}
                  </Link>
                  <span className="text-[10px] text-slate-400">M{s.step.module}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-500">{s.step.ownerRole}</span>
                  <span className={`pill border ${statusClass[s.status] ?? ''}`}>{s.status}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATUSES.map((st) => {
          const items = eng.steps.filter((s) => s.status === st);
          return (
            <div key={st} className="card p-3 min-h-[200px]">
              <div className="flex justify-between items-center mb-2">
                <div className={`pill border ${statusClass[st]}`}>{st}</div>
                <div className="text-xs text-slate-500">{items.length}</div>
              </div>
              <ul className="space-y-2">
                {items.map((s) => (
                  <li key={s.id}>
                    <Link href={`/engagements/${eng.id}/steps/${s.id}`} className="block bg-white border rounded p-2 hover:border-brand-500">
                      <div className="text-[11px] font-mono text-slate-500">{s.step.code} · M{s.step.module}</div>
                      <div className="text-sm font-medium">{s.step.title}</div>
                      <div className="text-[11px] text-slate-500">Owner: {s.step.ownerRole}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="text-xs text-slate-500">
        <Link href={`/engagements/${eng.id}`} className="text-brand-700 hover:underline">← Back to engagement</Link>
      </div>
    </div>
  );
}
