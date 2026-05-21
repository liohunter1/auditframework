import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const t = await p.workflowTemplate.findMany({ include: { auditType: true, _count: { select: { steps: true } } } });
console.log('TEMPLATES:');
for (const x of t) console.log(`  ${x.id}  ${x.code}  type=${x.auditType?.name}  steps=${x._count.steps}`);
const e = await p.engagement.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { _count: { select: { steps: true } } } });
console.log('\nRECENT ENGAGEMENTS:');
for (const x of e) console.log(`  ${x.id}  code=${x.code}  client=${x.clientName}  templateId=${x.templateId}  steps=${x._count.steps}`);
await p.$disconnect();
