import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const es = await p.engagement.findMany({ include: { template: true, steps: { include: { step: true }, orderBy: { order: 'asc' } } } });
for (const e of es) {
  console.log('---', e.code, 'tpl=', e.template?.code, 'steps=', e.steps.length);
  for (const s of e.steps) console.log(' ', s.order, s.step.code, '|', s.step.title, '| status=', s.status);
}
await p.$disconnect();
