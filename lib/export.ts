import { prisma } from './prisma';
import { severity } from './severity';

export async function fullEngagementJson(engagementId: string) {
  const eng = await prisma.engagement.findUnique({
    where: { id: engagementId },
    include: {
      client: true,
      template: { include: { steps: true, auditType: true } },
      steps: { include: { step: true }, orderBy: { order: 'asc' } },
      evidence: { include: { custody: true } },
      findings: { include: { evidence: true, remediations: true, retests: true } },
      remediations: true,
      risks: true,
      retests: true,
      reports: true,
      signoffs: true,
    },
  });
  return eng;
}

export function toCsv(rows: Record<string, unknown>[], cols: string[]): string {
  const esc = (v: unknown) => {
    if (v == null) return '';
    const s = typeof v === 'string' ? v : v instanceof Date ? v.toISOString() : JSON.stringify(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

export async function findingsCsv(engagementId: string) {
  const list = await prisma.finding.findMany({ where: { engagementId } });
  const rows = list.map((f) => {
    const sev = severity(f.likelihood, f.impact, f.sensitiveOverlay);
    return {
      ref: f.ref, title: f.title, module: f.module, severity: sev.sev, score: sev.score,
      status: f.status, owner: f.owner, targetDate: f.targetDate?.toISOString() ?? '',
      criteria: f.criteria, recommendation: f.recommendation,
    };
  });
  return toCsv(rows, ['ref', 'title', 'module', 'severity', 'score', 'status', 'owner', 'targetDate', 'criteria', 'recommendation']);
}

export async function evidenceCsv(engagementId: string) {
  const list = await prisma.evidenceItem.findMany({ where: { engagementId } });
  return toCsv(
    list.map((e) => ({
      evId: e.evId, module: e.module, title: e.title, status: e.status,
      personalData: e.hasPersonalData, pseudonymised: e.pseudonymised, sha256: e.sha256 ?? '',
      receivedAt: e.receivedAt?.toISOString() ?? '',
    })),
    ['evId', 'module', 'title', 'status', 'personalData', 'pseudonymised', 'sha256', 'receivedAt']
  );
}

export async function risksCsv(engagementId: string) {
  const list = await prisma.riskRegisterEntry.findMany({ where: { engagementId } });
  return toCsv(
    list.map((r) => ({
      ref: r.ref, category: r.category, title: r.title, ownerRole: r.ownerRole,
      inherent: r.inherentLikelihood * r.inherentImpact,
      residual: r.residualLikelihood * r.residualImpact,
      treatment: r.treatment, status: r.status,
    })),
    ['ref', 'category', 'title', 'ownerRole', 'inherent', 'residual', 'treatment', 'status']
  );
}

export async function remediationCsv(engagementId: string) {
  const list = await prisma.remediationAction.findMany({ where: { engagementId }, include: { finding: true } });
  return toCsv(
    list.map((r) => ({
      id: r.id, finding: r.finding.ref, action: r.action, owner: r.owner, status: r.status,
      targetDate: r.targetDate?.toISOString() ?? '', revisedDate: r.revisedDate?.toISOString() ?? '',
      closedAt: r.closedAt?.toISOString() ?? '',
    })),
    ['id', 'finding', 'action', 'owner', 'status', 'targetDate', 'revisedDate', 'closedAt']
  );
}
