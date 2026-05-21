import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser, canAdvanceStep } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import {
  parseChecklist, parseChecklistState, mergeChecklist,
  validateStepCompletion, advanceStep,
} from '@/lib/workflow';

export const dynamic = 'force-dynamic';

async function toggleChecklist(formData: FormData) {
  'use server';
  const user = await requireUser();
  const stepId = String(formData.get('stepId'));
  const itemId = String(formData.get('itemId'));
  const es = await prisma.engagementStep.findUnique({ where: { id: stepId }, include: { step: true } });
  if (!es) return;
  const items = parseChecklist(es.step.checklist);
  const state = parseChecklistState(es.checklistState);
  const idx = state.findIndex((s) => s.id === itemId);
  if (idx >= 0) {
    state[idx] = { id: itemId, done: !state[idx].done, ts: new Date().toISOString(), by: user.email };
  } else {
    state.push({ id: itemId, done: true, ts: new Date().toISOString(), by: user.email });
  }
  // ensure all items represented
  const map = new Map(state.map((s) => [s.id, s]));
  for (const it of items) if (!map.has(it.id)) map.set(it.id, { id: it.id, done: false });
  await prisma.engagementStep.update({ where: { id: stepId }, data: { checklistState: JSON.stringify(Array.from(map.values())) } });
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'UPDATE', entityType: 'EngagementStep', entityId: stepId, engagementId: es.engagementId, details: { item: itemId } });
  revalidatePath(`/engagements/${es.engagementId}/steps/${stepId}`);
}

async function transition(formData: FormData) {
  'use server';
  const user = await requireUser();
  const stepId = String(formData.get('stepId'));
  const target = String(formData.get('target')) as 'InProgress' | 'InReview' | 'Complete' | 'Blocked' | 'Skipped';
  const notes = String(formData.get('notes') || '') || undefined;
  const blockedReason = String(formData.get('blockedReason') || '') || undefined;
  const es = await prisma.engagementStep.findUnique({ where: { id: stepId }, include: { step: true } });
  if (!es) return;
  const base = `/engagements/${es.engagementId}/steps/${stepId}`;
  try {
    if (!canAdvanceStep(user.role, es.step.ownerRole)) {
      throw new Error(`Role ${user.role} cannot advance steps owned by ${es.step.ownerRole}`);
    }
    await advanceStep(stepId, user.email, target, { notes, blockedReason });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    revalidatePath(base);
    redirect(`${base}?err=${encodeURIComponent(msg)}`);
  }
  revalidatePath(base);
  revalidatePath(`/engagements/${es.engagementId}/workflow`);
  redirect(`${base}?ok=${encodeURIComponent('Step set to ' + target)}`);
}

async function saveNotes(formData: FormData) {
  'use server';
  const user = await requireUser();
  const stepId = String(formData.get('stepId'));
  const notes = String(formData.get('notes') || '');
  const es = await prisma.engagementStep.findUnique({ where: { id: stepId } });
  if (!es) return;
  await prisma.engagementStep.update({ where: { id: stepId }, data: { notes } });
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'UPDATE', entityType: 'EngagementStep', entityId: stepId, engagementId: es.engagementId, details: { field: 'notes' } });
  revalidatePath(`/engagements/${es.engagementId}/steps/${stepId}`);
}

export default async function StepPage({ params, searchParams }: { params: { id: string; stepId: string }; searchParams?: { err?: string; ok?: string } }) {
  let user;
  try { user = await requireUser(); } catch { redirect('/login'); }
  const es = await prisma.engagementStep.findUnique({
    where: { id: params.stepId },
    include: { step: true, engagement: { include: { client: true } } },
  });
  if (!es || es.engagementId !== params.id) notFound();
  const flashErr = searchParams?.err;
  const flashOk = searchParams?.ok;

  const items = mergeChecklist(parseChecklist(es.step.checklist), parseChecklistState(es.checklistState));
  const validation = await validateStepCompletion(es.id);
  const canAdvance = canAdvanceStep(user.role, es.step.ownerRole);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-slate-500 font-mono">{es.step.code} · Module {es.step.module} · Owner: {es.step.ownerRole}</div>
          <h1 className="text-2xl font-bold">{es.step.title}</h1>
          <div className="text-sm text-slate-600">{es.engagement.code} — {es.engagement.client?.name ?? es.engagement.clientName}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Status</div>
          <div className="text-lg font-semibold">{es.status}</div>
          {es.startedAt && <div className="text-[11px] text-slate-500">Started: {new Date(es.startedAt).toLocaleString()}</div>}
          {es.completedAt && <div className="text-[11px] text-slate-500">Completed: {new Date(es.completedAt).toLocaleString()}</div>}
        </div>
      </div>

      {flashErr && (
        <div className="rounded border border-rose-300 bg-rose-50 text-rose-800 text-sm px-3 py-2">
          <strong>Could not advance step:</strong> {flashErr}
        </div>
      )}
      {flashOk && !flashErr && (
        <div className="rounded border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm px-3 py-2">
          {flashOk}
        </div>
      )}

      <section className="card p-5">
        <h2 className="font-semibold mb-2">Description</h2>
        <p className="text-sm text-slate-700">{es.step.description}</p>
        {es.step.prerequisites && <div className="text-xs text-slate-500 mt-2">Prerequisites: <span className="font-mono">{es.step.prerequisites}</span></div>}
        {es.step.evidenceRefs && <div className="text-xs text-slate-500">Evidence required: <span className="font-mono">{es.step.evidenceRefs}</span></div>}
        <div className="text-xs text-slate-500 mt-1">Completion criteria: {es.step.completionCriteria}</div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Checklist</h2>
        <ul className="space-y-2">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 border-b py-2">
              <form action={toggleChecklist}>
                <input type="hidden" name="stepId" value={es.id} />
                <input type="hidden" name="itemId" value={it.id} />
                <button className={`w-6 h-6 rounded border flex items-center justify-center text-xs ${it.done ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-white border-slate-300'}`}>
                  {it.done ? '✓' : ''}
                </button>
              </form>
              <div className="flex-1">
                <div className="text-sm">{it.text} {it.mandatory && <span className="text-[10px] text-rose-600 ml-1">MANDATORY</span>}</div>
                {it.ts && <div className="text-[11px] text-slate-500">By {it.by} · {new Date(it.ts).toLocaleString()}</div>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={`card p-5 ${validation.valid ? 'border-emerald-300' : 'border-amber-300'}`}>
        <h2 className="font-semibold mb-2">Validation</h2>
        {validation.valid ? (
          <div className="text-sm text-emerald-700">All completion criteria satisfied.</div>
        ) : (
          <ul className="text-sm text-amber-800 list-disc ml-5 space-y-1">
            {validation.reasons.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        )}
      </section>

      <section className="card p-5 grid md:grid-cols-2 gap-4">
        <form action={saveNotes} className="space-y-2">
          <h3 className="font-semibold">Working notes</h3>
          <textarea name="notes" defaultValue={es.notes ?? ''} rows={6} className="input w-full" />
          <input type="hidden" name="stepId" value={es.id} />
          <button className="btn btn-ghost">Save notes</button>
        </form>
        <form action={transition} className="space-y-2">
          <h3 className="font-semibold">Advance step</h3>
          {!canAdvance && <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded p-2">Your role ({user.role}) cannot advance steps owned by {es.step.ownerRole}.</div>}
          <input type="hidden" name="stepId" value={es.id} />
          <select name="target" className="input w-full" disabled={!canAdvance}>
            <option value="InProgress">Mark In Progress</option>
            <option value="InReview">Send for Review</option>
            <option value="Complete">Mark Complete (validates)</option>
            <option value="Blocked">Mark Blocked</option>
            <option value="Skipped">Skip</option>
          </select>
          <input name="blockedReason" placeholder="Blocked reason (if applicable)" className="input w-full" disabled={!canAdvance} />
          <button className="btn btn-primary" disabled={!canAdvance}>Apply</button>
        </form>
      </section>

      <div className="text-xs">
        <Link href={`/engagements/${es.engagementId}/workflow`} className="text-brand-700 hover:underline">← Back to workflow board</Link>
      </div>
    </div>
  );
}
