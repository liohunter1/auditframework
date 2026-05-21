import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { severity, SLA_DAYS } from '@/lib/severity';
import FindingForm from './FindingForm';

export const dynamic = 'force-dynamic';

async function create(formData: FormData) {
  'use server';
  const engagementId = String(formData.get('engagementId'));
  const ref = String(formData.get('ref') || '').trim();
  const title = String(formData.get('title') || '').trim();
  const moduleNum = String(formData.get('module') || '03').padStart(2, '0');
  const condition = String(formData.get('condition') || '');
  const criteria = String(formData.get('criteria') || '');
  const cause = String(formData.get('cause') || '');
  const consequence = String(formData.get('consequence') || '');
  const recommendation = String(formData.get('recommendation') || '');
  const owner = String(formData.get('owner') || 'ICT').trim() || 'ICT';
  const likelihood = parseInt(String(formData.get('likelihood') || '3'), 10);
  const impact = parseInt(String(formData.get('impact') || '3'), 10);
  const sensitiveOverlay = formData.get('sensitiveOverlay') === 'on';
  const cvss = String(formData.get('cvss') || '') || null;
  const retestMethod = String(formData.get('retestMethod') || '') || null;
  const evidenceIds = formData.getAll('evidenceIds').map(String);

  const { sev } = severity(likelihood, impact, sensitiveOverlay);
  const targetDate = new Date(Date.now() + SLA_DAYS[sev] * 86400000);

  const f = await prisma.finding.create({
    data: {
      engagementId, ref, title, module: moduleNum,
      condition, criteria, cause, consequence, recommendation,
      owner, likelihood, impact, sensitiveOverlay, cvss,
      targetDate, retestMethod, status: 'Open',
      evidence: { create: evidenceIds.map((id) => ({ evidenceId: id })) },
      remediations: { create: [{ engagementId, action: recommendation || 'Remediate per finding', owner, targetDate, status: 'NotStarted' }] },
    },
  });
  redirect(`/findings/${f.id}`);
}

export default async function NewFinding() {
  const [engagements, evidence, authorities] = await Promise.all([
    prisma.engagement.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.evidenceItem.findMany({ orderBy: { evId: 'asc' } }),
    prisma.authorityRef.findMany({ orderBy: { authId: 'asc' } }),
  ]);
  return (
    <div className="max-w-4xl">
      <Link href="/findings" className="text-sm text-brand-600">← Findings</Link>
      <h1 className="text-2xl font-bold mt-1 mb-4">New Finding (CCCCRROD)</h1>
      <FindingForm action={create} engagements={engagements} evidence={evidence} authorities={authorities} />
    </div>
  );
}
