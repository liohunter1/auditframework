// Demo dataset for local exploration of SAOS. Idempotent: re-running just upserts.
// Creates one client, one engagement (with steps from the default workflow template),
// one evidence item, one finding, one remediation action, one risk register entry,
// and a starter Report so all the index pages render with content.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // ---- Client ----
  const client = await prisma.client.upsert({
    where: { code: 'DEMO-CLIENT-001' },
    update: {},
    create: {
      code: 'DEMO-CLIENT-001',
      name: 'Demo SACCO Ltd.',
      sector: 'SACCO / Cooperative',
      contactEmail: 'ceo@demo-sacco.example',
      contactPhone: '+254 700 000 000',
      registrationNo: 'CS/12345',
      jurisdiction: 'KE',
      notes: 'Demo client created by scripts/seed-demo.mjs for local exploration.',
    },
  });

  // ---- Workflow template (use the first available, prefer SACCO/DPA) ----
  const template =
    (await prisma.workflowTemplate.findFirst({
      where: { code: { in: ['TPL-SACCO-1.0', 'TPL-DPA-1.0'] } },
      include: { steps: { orderBy: { order: 'asc' } } },
    })) ||
    (await prisma.workflowTemplate.findFirst({ include: { steps: { orderBy: { order: 'asc' } } } }));
  if (!template) {
    throw new Error('No workflow template found. Run `npm run db:seed` first.');
  }

  // ---- Engagement ----
  const engagement = await prisma.engagement.upsert({
    where: { code: 'DEMO-ENG-001' },
    update: {},
    create: {
      code: 'DEMO-ENG-001',
      clientId: client.id,
      clientName: client.name,
      templateId: template.id,
      scope: 'IT general controls, NAV ERP data integrity, DR/BCP readiness, and DPA compliance for FY 2025-2026.',
      objectives:
        '1) Assess ITGC posture against ISO 27001/CIS Controls.\n2) Validate NAV core-banking data integrity.\n3) Test DR/backup recoverability.\n4) Confirm Kenya DPA 2019 lawful-basis and DSR readiness.',
      periodStart: new Date('2025-07-01'),
      periodEnd: new Date('2026-06-30'),
      status: 'Fieldwork',
      partner: 'A. Partner',
      manager: 'M. Manager',
    },
  });

  // ---- Engagement steps from template ----
  for (const s of template.steps) {
    await prisma.engagementStep.upsert({
      where: { engagementId_stepId: { engagementId: engagement.id, stepId: s.id } },
      update: {},
      create: {
        engagementId: engagement.id,
        stepId: s.id,
        order: s.order,
        status: s.order === 1 ? 'Completed' : s.order <= 3 ? 'InProgress' : 'Pending',
        startedAt: s.order <= 3 ? new Date() : null,
        completedAt: s.order === 1 ? new Date() : null,
        checklistState: '[]',
      },
    });
  }

  // ---- Evidence item ----
  const evidence = await prisma.evidenceItem.upsert({
    where: { evId: 'EV-DEMO-001' },
    update: {},
    create: {
      evId: 'EV-DEMO-001',
      module: '03-ITGC',
      title: 'Active Directory privileged user export',
      description: 'Filtered list of Domain Admins and accounts with Reset Password rights as of fieldwork date.',
      source: 'Domain Controller — PowerShell (Get-ADGroupMember Domain Admins)',
      hasPersonalData: true,
      pseudonymised: true,
      status: 'Received',
      receivedAt: new Date(),
      engagementId: engagement.id,
      clientId: client.id,
      custody: {
        create: [
          {
            engagementId: engagement.id,
            clientId: client.id,
            fromActor: 'IT Manager (client)',
            toActor: 'Auditor (SAOS)',
            action: 'Transfer',
            location: 'Encrypted USB → SAOS evidence vault',
            hashVerified: true,
            notes: 'SHA-256 verified on receipt.',
          },
        ],
      },
    },
  });

  // ---- Finding ----
  const finding = await prisma.finding.upsert({
    where: { ref: 'FND-DEMO-001' },
    update: {},
    create: {
      ref: 'FND-DEMO-001',
      title: 'Excessive Domain Admin membership',
      module: '03-ITGC',
      condition:
        '7 user accounts hold Domain Admin rights in production AD, including 2 shared service accounts and 1 ex-employee.',
      criteria:
        'ISO 27001 A.9.2.3 (Management of privileged access rights); CIS Controls v8 Control 5 (Account Management).',
      cause:
        'No quarterly privileged-access recertification; service-account naming convention not enforced; HR-IT joiner-mover-leaver gap.',
      consequence:
        'Unauthorized privileged actions could result in undetected data loss, fraud, or regulatory breach under Kenya DPA s.41.',
      recommendation:
        'Reduce Domain Admins to ≤3 named individuals; replace shared service accounts with gMSAs; implement quarterly recertification.',
      owner: 'Head of IT',
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      likelihood: 4,
      impact: 4,
      sensitiveOverlay: false,
      status: 'Open',
      retestMethod: 'Re-export Domain Admins list and review HR leaver report.',
      engagementId: engagement.id,
      clientId: client.id,
      evidence: { create: [{ evidenceId: evidence.id }] },
    },
  });

  // ---- Remediation ----
  await prisma.remediationAction.upsert({
    where: { id: 'demo-remediation-001' },
    update: {},
    create: {
      id: 'demo-remediation-001',
      findingId: finding.id,
      engagementId: engagement.id,
      clientId: client.id,
      action:
        'Audit and reduce Domain Admin membership; rotate service accounts to gMSAs; document recertification SOP.',
      owner: 'Head of IT',
      compensating: 'Enable PIM-style break-glass with MFA + 4-hour TTL until permanent fix.',
      targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'InProgress',
    },
  });

  // ---- Risk register ----
  await prisma.riskRegisterEntry.upsert({
    where: { ref: 'RSK-DEMO-001' },
    update: {},
    create: {
      ref: 'RSK-DEMO-001',
      engagementId: engagement.id,
      clientId: client.id,
      category: 'IT General Controls',
      title: 'Privileged access sprawl on core domain',
      description:
        'Lack of recertification and shared service accounts create a path to unaudited admin actions on production systems.',
      inherentLikelihood: 4,
      inherentImpact: 4,
      controls: 'Quarterly review (designed, not operating); MFA on admin sign-in.',
      residualLikelihood: 3,
      residualImpact: 4,
      treatment: 'Mitigate',
      ownerRole: 'Head of IT',
      reviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      status: 'Open',
    },
  });

  // ---- Report skeleton ----
  await prisma.report.upsert({
    where: { id: 'demo-report-001' },
    update: {},
    create: {
      id: 'demo-report-001',
      engagementId: engagement.id,
      clientId: client.id,
      type: 'DraftReport',
      title: 'Demo SACCO — IT Audit Draft Report (FY 2025-2026)',
      version: '0.1',
      status: 'Draft',
      bodyJson: JSON.stringify({
        executiveSummary:
          'Fieldwork identified one high-severity ITGC finding (privileged access sprawl). Other modules are in progress.',
        scope: 'ITGC, NAV ERP, DR/BCP, DPA.',
        findings: ['FND-DEMO-001'],
      }),
    },
  });

  console.log('Demo data ready:');
  console.log('  Client     :', client.code, '—', client.name);
  console.log('  Engagement :', engagement.code, '(template:', template.code, ')');
  console.log('  Evidence   :', evidence.evId);
  console.log('  Finding    :', finding.ref);
  console.log('Visit /clients, /engagements, /evidence, /findings, /risks, /remediation.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
