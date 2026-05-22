import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const models = [
  ['User', p.user], ['Client', p.client], ['Engagement', p.engagement],
  ['EngagementStep', p.engagementStep], ['EvidenceItem', p.evidenceItem],
  ['EvidenceRequest', p.evidenceRequest], ['Finding', p.finding],
  ['RemediationAction', p.remediationAction], ['RiskRegisterEntry', p.riskRegisterEntry],
  ['Report', p.report], ['WorkflowTemplate', p.workflowTemplate],
  ['WorkflowStep', p.workflowStep], ['AuditType', p.auditType],
  ['AuthorityRef', p.authorityRef], ['CrosswalkEntry', p.crosswalkEntry],
  ['ModuleSignoff', p.moduleSignoff], ['CustodyEvent', p.custodyEvent],
  ['FindingEvidence', p.findingEvidence], ['RetestResult', p.retestResult],
  ['AuditTrail', p.auditTrail], ['Invite', p.invite],
  ['PasswordResetToken', p.passwordResetToken],
  ['EmailVerificationToken', p.emailVerificationToken], ['Session', p.session],
];
for (const [name, model] of models) {
  const c = await model.count();
  console.log(name.padEnd(24), c);
}
await p.$disconnect();
