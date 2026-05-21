import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const id = process.argv[2];
const e = await p.engagement.findUnique({
  where: { id },
  include: { template: true, steps: { include: { step: true }, orderBy: { order: 'asc' } } },
});
if (!e) { console.log('NOT FOUND'); process.exit(0); }
console.log('eng:', e.code, 'templateId:', e.templateId, 'template:', e.template?.code, 'stepCount:', e.steps.length);
for (const s of e.steps) console.log(s.order, s.step.code, s.step.title, s.status);
await p.$disconnect();
