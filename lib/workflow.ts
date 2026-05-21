import { prisma } from './prisma';
import { logTrail } from './trail';

export type ChecklistItem = { id: string; text: string; mandatory: boolean };
export type ChecklistState = { id: string; done: boolean; ts?: string; by?: string };

export function parseChecklist(s: string | null | undefined): ChecklistItem[] {
  if (!s) return [];
  try { return JSON.parse(s) as ChecklistItem[]; } catch { return []; }
}

export function parseChecklistState(s: string | null | undefined): ChecklistState[] {
  if (!s) return [];
  try { return JSON.parse(s) as ChecklistState[]; } catch { return []; }
}

export function mergeChecklist(items: ChecklistItem[], state: ChecklistState[]) {
  return items.map((it) => {
    const st = state.find((s) => s.id === it.id);
    return { ...it, done: st?.done ?? false, ts: st?.ts, by: st?.by };
  });
}

export type StepValidation = { valid: boolean; reasons: string[] };

export async function validateStepCompletion(engagementStepId: string): Promise<StepValidation> {
  const es = await prisma.engagementStep.findUnique({
    where: { id: engagementStepId },
    include: { step: true, engagement: true },
  });
  if (!es) return { valid: false, reasons: ['Step not found'] };

  const reasons: string[] = [];
  const items = parseChecklist(es.step.checklist);
  const state = parseChecklistState(es.checklistState);
  for (const it of items) {
    if (it.mandatory) {
      const st = state.find((s) => s.id === it.id);
      if (!st?.done) reasons.push(`Mandatory checklist item not completed: ${it.text}`);
    }
  }

  // prerequisite enforcement
  if (es.step.prerequisites) {
    const codes = es.step.prerequisites.split(',').map((s) => s.trim()).filter(Boolean);
    for (const code of codes) {
      const pre = await prisma.engagementStep.findFirst({
        where: { engagementId: es.engagementId, step: { code } },
        include: { step: true },
      });
      if (!pre) reasons.push(`Prerequisite ${code} not found in engagement`);
      else if (pre.status !== 'Complete') reasons.push(`Prerequisite ${code} (${pre.step.title}) not Complete`);
    }
  }

  // evidence enforcement (any one EvidenceItem with module matching step is acceptable)
  if (es.step.evidenceRefs) {
    const required = es.step.evidenceRefs.split(',').map((s) => s.trim()).filter(Boolean);
    for (const r of required) {
      const has = await prisma.evidenceItem.findFirst({
        where: { engagementId: es.engagementId, OR: [{ source: { contains: r } }, { description: { contains: r } }, { title: { contains: r } }] },
      });
      if (!has) reasons.push(`Evidence linked to ${r} is missing`);
    }
  }

  return { valid: reasons.length === 0, reasons };
}

export async function instantiateWorkflow(engagementId: string, templateId: string) {
  const steps = await prisma.workflowStep.findMany({ where: { templateId }, orderBy: { order: 'asc' } });
  for (const s of steps) {
    await prisma.engagementStep.upsert({
      where: { engagementId_stepId: { engagementId, stepId: s.id } },
      create: { engagementId, stepId: s.id, order: s.order, status: 'Pending' },
      update: {},
    });
  }
  await prisma.engagement.update({ where: { id: engagementId }, data: { templateId } });
  await logTrail({
    action: 'CREATE',
    entityType: 'Workflow',
    entityId: templateId,
    engagementId,
    details: { stepCount: steps.length },
  });
}

export async function advanceStep(engagementStepId: string, by: string, target: 'InProgress' | 'InReview' | 'Complete' | 'Blocked' | 'Skipped', extra?: { notes?: string; blockedReason?: string }) {
  const es = await prisma.engagementStep.findUnique({ where: { id: engagementStepId }, include: { step: true } });
  if (!es) throw new Error('Step not found');

  if (target === 'Complete') {
    const v = await validateStepCompletion(engagementStepId);
    if (!v.valid) throw new Error('Cannot complete: ' + v.reasons.join('; '));
  }

  const data: Record<string, unknown> = { status: target, notes: extra?.notes ?? es.notes };
  if (target === 'InProgress' && !es.startedAt) data.startedAt = new Date();
  if (target === 'Complete') { data.completedAt = new Date(); }
  if (target === 'InReview') { data.reviewedAt = null; }
  if (target === 'Blocked') { data.blockedReason = extra?.blockedReason ?? 'Blocked'; }

  await prisma.engagementStep.update({ where: { id: engagementStepId }, data });

  await logTrail({
    actorEmail: by,
    action: 'ADVANCE',
    entityType: 'EngagementStep',
    entityId: engagementStepId,
    engagementId: es.engagementId,
    details: { from: es.status, to: target, stepCode: es.step.code },
  });
}

export async function workflowProgress(engagementId: string) {
  const all = await prisma.engagementStep.findMany({ where: { engagementId } });
  const total = all.length;
  const done = all.filter((s) => s.status === 'Complete' || s.status === 'Skipped').length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

/**
 * Compute the engagement's "next actionable step" — the lowest-order step that
 * is not Complete/Skipped. Returns the step plus a derived checklist progress
 * snapshot and the validator output, so the UI can render a single "what now"
 * card without the auditor having to dig through the workflow board.
 */
export async function nextActionableStep(engagementId: string) {
  const candidates = await prisma.engagementStep.findMany({
    where: { engagementId, status: { notIn: ['Complete', 'Skipped'] } },
    include: { step: true },
    orderBy: { order: 'asc' },
  });
  if (candidates.length === 0) return null;
  const es = candidates[0];
  const items = parseChecklist(es.step.checklist);
  const state = parseChecklistState(es.checklistState);
  const merged = mergeChecklist(items, state);
  const open = merged.filter((m) => !m.done);
  const validation = await validateStepCompletion(es.id);
  return {
    engagementStep: es,
    step: es.step,
    checklistTotal: items.length,
    checklistDone: items.length - open.length,
    openItems: open,
    validation,
  };
}
