// Built-in workflow templates seeded into the system.
// Each step's `checklist` is JSON-encoded.
export type SeedStep = {
  order: number;
  code: string;
  title: string;
  module: string;
  description: string;
  ownerRole: string;
  prerequisites?: string;
  evidenceRefs?: string;
  checklist: { id: string; text: string; mandatory: boolean }[];
  validation?: string;
  completionCriteria: string;
  estimatedHours?: number;
};

export type SeedTemplate = {
  code: string;
  name: string;
  version: string;
  auditTypeCode: string;
  steps: SeedStep[];
};

const cl = (...items: [string, string, boolean?][]) =>
  items.map(([id, text, mandatory]) => ({ id, text, mandatory: mandatory !== false }));

export const AUDIT_TYPES = [
  { code: 'FULL', name: 'Full Cybersecurity & Systems Audit', description: 'End-to-end audit covering governance, ITGC, infrastructure, ERP, DR/BCP, DPA compliance.', defaultDurationDays: 90 },
  { code: 'GOV', name: 'Governance & Compliance Review', description: 'Board-level governance, ICT governance, risk management, regulatory compliance.', defaultDurationDays: 30 },
  { code: 'ITGC', name: 'IT General Controls Audit', description: 'Access, change, operations, backup, computer operations.', defaultDurationDays: 45 },
  { code: 'VAPT', name: 'Vulnerability & Penetration Test', description: 'External & internal VA, web/API/mobile pentest.', defaultDurationDays: 30 },
  { code: 'ERP', name: 'ERP / Core Banking Review', description: 'NAV / core-banking configuration, SoD, posting setup, data integrity.', defaultDurationDays: 45 },
  { code: 'DR', name: 'DR / BCP Audit', description: 'BIA, BCP, DR, backup integrity, restore testing.', defaultDurationDays: 30 },
  { code: 'DPA', name: 'Kenya Data Protection Act Compliance Audit', description: 'DPA 2019 + ODPC regulations: registration, lawful basis, ROPA, DPIA, DSR, breach.', defaultDurationDays: 45 },
];

const FULL_STEPS: SeedStep[] = [
  { order: 1, code: 'STEP-01', title: 'Initialise client & engagement', module: '01', description: 'Create or select client; establish engagement code, period, partner, manager, and high-level scope.', ownerRole: 'Manager',
    checklist: cl(['c1', 'Client record created/selected'], ['c2', 'Engagement code allocated'], ['c3', 'Partner & manager assigned'], ['c4', 'Period defined']),
    completionCriteria: 'Engagement record exists with client, period, partner, manager.', estimatedHours: 4 },
  { order: 2, code: 'STEP-02', title: 'Define scope & objectives', module: '01', description: 'Document scope statement, in/out of scope, objectives, regulatory drivers (DPA/SASRA), and constraints.', ownerRole: 'Manager', prerequisites: 'STEP-01',
    checklist: cl(['c1', 'Scope statement documented'], ['c2', 'Objectives mapped to standards'], ['c3', 'Out-of-scope items listed'], ['c4', 'Auditor authorisation letter signed', false]),
    completionCriteria: 'Scope and objectives recorded on engagement.', estimatedHours: 6 },
  { order: 3, code: 'STEP-03', title: 'Generate evidence request list', module: '01', description: 'Issue PBC list (ER-A through ER-M) to client; track ownership.', ownerRole: 'Auditor', prerequisites: 'STEP-02',
    checklist: cl(['c1', 'ER list issued to client'], ['c2', 'Owners assigned per area'], ['c3', 'Submission deadlines agreed']),
    completionCriteria: 'Evidence request register issued; owners and dates recorded.', estimatedHours: 4 },
  { order: 4, code: 'STEP-04', title: 'Governance & ICT governance review', module: '03', description: 'Test board oversight, ICT/Risk Committee, charters, strategy, risk register.', ownerRole: 'Auditor', prerequisites: 'STEP-03', evidenceRefs: 'ER-A-01,ER-A-03,ER-A-04,ER-A-06',
    checklist: cl(['c1', 'Charters reviewed'], ['c2', '12 months minutes sampled'], ['c3', 'Strategy & ICT alignment assessed'], ['c4', 'Risk register tested for currency']),
    completionCriteria: 'Governance findings documented or NIL noted.', estimatedHours: 16 },
  { order: 5, code: 'STEP-05', title: 'ITGC review (Access, Change, Operations)', module: '03', description: 'Test JML, MFA, privileged access, change tickets, batch operations, backup ops.', ownerRole: 'Auditor', prerequisites: 'STEP-04', evidenceRefs: 'ER-D-01,ER-D-09,ER-E-01,ER-E-03,ER-G-01,ER-G-02',
    checklist: cl(['c1', 'JML samples tested (n=10 each)'], ['c2', 'MFA enforcement verified'], ['c3', 'Privileged accounts reviewed'], ['c4', 'Change tickets sampled (n=25)'], ['c5', 'Backup jobs sampled (90d)']),
    completionCriteria: 'ITGC working papers complete with sample evidence.', estimatedHours: 40 },
  { order: 6, code: 'STEP-06', title: 'Infrastructure & network review', module: '04', description: 'Network diagram, segmentation, firewall rules, VPN, wireless.', ownerRole: 'Auditor', prerequisites: 'STEP-03', evidenceRefs: 'ER-H-01,ER-H-02,ER-H-03',
    checklist: cl(['c1', 'Network diagram validated'], ['c2', 'Firewall ruleset reviewed for ANY-ANY'], ['c3', 'VPN config & users reviewed'], ['c4', 'Segmentation tested']),
    completionCriteria: 'Network architecture & segmentation conclusions documented.', estimatedHours: 24 },
  { order: 7, code: 'STEP-07', title: 'Vulnerability assessment', module: '04', description: 'Authenticated VA on servers, endpoints, network devices.', ownerRole: 'Auditor', prerequisites: 'STEP-06',
    checklist: cl(['c1', 'Targets agreed in writing'], ['c2', 'Authenticated scan completed'], ['c3', 'Findings deduplicated'], ['c4', 'False positives validated']),
    completionCriteria: 'VA report with prioritised findings.', estimatedHours: 24 },
  { order: 8, code: 'STEP-08', title: 'Penetration testing (external/internal)', module: '04', description: 'OWASP-aligned web/API/mobile pentest under signed authorisation.', ownerRole: 'Auditor', prerequisites: 'STEP-07',
    checklist: cl(['c1', 'CMCA s.14/16 authorisation letter held'], ['c2', 'Rules of engagement signed'], ['c3', 'Test windows logged'], ['c4', 'Findings include reproduction steps']),
    completionCriteria: 'Pentest report with severity, reproduction, remediation.', estimatedHours: 60 },
  { order: 9, code: 'STEP-09', title: 'ERP / NAV review', module: '05', description: 'Permission sets, SoD, Change Log, posting setup, no. series, EOL.', ownerRole: 'Auditor', prerequisites: 'STEP-05', evidenceRefs: 'ER-I-01,ER-I-02,ER-I-03,ER-I-04,ER-I-05',
    checklist: cl(['c1', 'Permission sets exported & analysed'], ['c2', 'SoD conflicts identified'], ['c3', 'Change Log Setup verified'], ['c4', 'Posting setup tested'], ['c5', 'EOL status documented']),
    completionCriteria: 'ERP working paper with SoD matrix and Change Log conclusions.', estimatedHours: 40 },
  { order: 10, code: 'STEP-10', title: 'Data integrity testing', module: '05', description: 'Loan portfolio, interest accrual, posting accuracy, reconciliations.', ownerRole: 'Auditor', prerequisites: 'STEP-09', evidenceRefs: 'ER-I-06,ER-I-07,ER-I-08,ER-I-09',
    checklist: cl(['c1', 'Loan portfolio extract validated'], ['c2', 'Interest recalculated for sample'], ['c3', 'Bank recs sampled (3 months)'], ['c4', 'Trial balance ties']),
    completionCriteria: 'Data-integrity working paper signed by manager.', estimatedHours: 24 },
  { order: 11, code: 'STEP-11', title: 'Database review', module: '05', description: 'SQL Server logins/roles, encryption at rest, backup integrity.', ownerRole: 'Auditor', prerequisites: 'STEP-09', evidenceRefs: 'ER-D-04',
    checklist: cl(['c1', 'Logins & server roles reviewed'], ['c2', 'TDE / encryption at rest verified'], ['c3', 'Backup chain reviewed']),
    completionCriteria: 'Database review documented.', estimatedHours: 16 },
  { order: 12, code: 'STEP-12', title: 'DR / BCP review', module: '06', description: 'BIA, RTO/RPO, BCP, DR plan, last restore test.', ownerRole: 'Auditor', prerequisites: 'STEP-03', evidenceRefs: 'ER-G-03,ER-G-04,ER-G-05',
    checklist: cl(['c1', 'BIA reviewed'], ['c2', 'RTO/RPO catalogue assessed'], ['c3', 'Last DR test report reviewed'], ['c4', 'Restore test sampled']),
    completionCriteria: 'Resilience conclusions documented.', estimatedHours: 24 },
  { order: 13, code: 'STEP-13', title: 'DPA / privacy compliance review', module: '02', description: 'Registration, ROPA, DPIA, DSR, breach register, processor DPAs, transfers.', ownerRole: 'Auditor', prerequisites: 'STEP-03', evidenceRefs: 'ER-C-01,ER-C-02,ER-C-04,ER-C-07,ER-C-09,ER-C-10',
    checklist: cl(['c1', 'ODPC registration verified'], ['c2', 'DPO appointment verified'], ['c3', 'ROPA completeness assessed'], ['c4', 'DPIA samples reviewed'], ['c5', 'Breach register reviewed'], ['c6', 'DPAs with processors reviewed']),
    completionCriteria: 'DPA gap analysis documented.', estimatedHours: 32 },
  { order: 14, code: 'STEP-14', title: 'Generate findings (CCCCRROD)', module: '08', description: 'Convert observations to findings with Condition, Criteria, Cause, Consequence, Recommendation, Remediation owner, Operating effectiveness, Disposition.', ownerRole: 'Manager', prerequisites: 'STEP-04,STEP-05,STEP-06,STEP-09,STEP-13',
    checklist: cl(['c1', 'Each finding has authority citation'], ['c2', 'Severity calculated (5x5)'], ['c3', 'Recommendation actionable'], ['c4', 'Owner assigned']),
    completionCriteria: 'All findings recorded with severity & owner.', estimatedHours: 24 },
  { order: 15, code: 'STEP-15', title: 'Build risk register', module: '08', description: 'Aggregate findings into risk register with inherent/residual scoring & treatment.', ownerRole: 'Manager', prerequisites: 'STEP-14',
    checklist: cl(['c1', 'Risks categorised'], ['c2', 'Inherent & residual scored'], ['c3', 'Treatment selected'], ['c4', 'Owner role assigned']),
    completionCriteria: 'Risk register complete and reviewed.', estimatedHours: 12 },
  { order: 16, code: 'STEP-16', title: 'Remediation roadmap', module: '08', description: 'Define remediation actions, owners, target dates, compensating controls.', ownerRole: 'Manager', prerequisites: 'STEP-14',
    checklist: cl(['c1', 'Action per finding'], ['c2', 'Target date within SLA'], ['c3', 'Compensating control documented where applicable']),
    completionCriteria: 'Every Open finding has at least one remediation action.', estimatedHours: 12 },
  { order: 17, code: 'STEP-17', title: 'Retest', module: '09', description: 'Retest closed findings against documented retest method.', ownerRole: 'Auditor', prerequisites: 'STEP-16',
    checklist: cl(['c1', 'Retest method executed'], ['c2', 'Result recorded (Pass/Fail/Partial)'], ['c3', 'Closure evidence linked']),
    completionCriteria: 'Retest results captured for each remediated finding.', estimatedHours: 24 },
  { order: 18, code: 'STEP-18', title: 'Generate reports', module: '08', description: 'Executive, Technical, Risk, Compliance, Remediation, Evidence Index, Board, Regulatory.', ownerRole: 'Manager', prerequisites: 'STEP-15,STEP-16',
    checklist: cl(['c1', 'Executive summary drafted'], ['c2', 'Technical report drafted'], ['c3', 'Risk register exported'], ['c4', 'Compliance report drafted'], ['c5', 'Reports peer-reviewed']),
    completionCriteria: 'All required reports exist and are in InReview or Approved.', estimatedHours: 24 },
  { order: 19, code: 'STEP-19', title: 'Partner sign-off', module: '08', description: 'Engagement Partner approves final reports and engagement closure.', ownerRole: 'Partner', prerequisites: 'STEP-18',
    checklist: cl(['c1', 'Reports approved'], ['c2', 'Module sign-offs complete'], ['c3', 'Quality review complete']),
    completionCriteria: 'Engagement status moved to Reporting/Closed; partner approval logged.', estimatedHours: 4 },
  { order: 20, code: 'STEP-20', title: 'Archive engagement', module: '09', description: 'Lock evidence, freeze working papers, set retention; mark engagement Archived.', ownerRole: 'Manager', prerequisites: 'STEP-19',
    checklist: cl(['c1', 'Evidence custody finalised'], ['c2', 'Retention period set'], ['c3', 'Engagement marked Archived']),
    completionCriteria: 'Engagement archived with retention metadata.', estimatedHours: 4 },
];

const sub = (codes: string[]): SeedStep[] => FULL_STEPS.filter((s) => codes.includes(s.code))
  .map((s, i) => ({ ...s, order: i + 1 }));

export const TEMPLATES: SeedTemplate[] = [
  { code: 'TPL-FULL-1.0', name: 'Full Cybersecurity & Systems Audit Workflow', version: '1.0', auditTypeCode: 'FULL', steps: FULL_STEPS },
  { code: 'TPL-GOV-1.0', name: 'Governance & Compliance Workflow', version: '1.0', auditTypeCode: 'GOV',
    steps: sub(['STEP-01', 'STEP-02', 'STEP-03', 'STEP-04', 'STEP-13', 'STEP-14', 'STEP-15', 'STEP-16', 'STEP-18', 'STEP-19', 'STEP-20']) },
  { code: 'TPL-ITGC-1.0', name: 'IT General Controls Workflow', version: '1.0', auditTypeCode: 'ITGC',
    steps: sub(['STEP-01', 'STEP-02', 'STEP-03', 'STEP-05', 'STEP-11', 'STEP-14', 'STEP-15', 'STEP-16', 'STEP-17', 'STEP-18', 'STEP-19', 'STEP-20']) },
  { code: 'TPL-VAPT-1.0', name: 'Vulnerability & Penetration Test Workflow', version: '1.0', auditTypeCode: 'VAPT',
    steps: sub(['STEP-01', 'STEP-02', 'STEP-03', 'STEP-06', 'STEP-07', 'STEP-08', 'STEP-14', 'STEP-15', 'STEP-16', 'STEP-17', 'STEP-18', 'STEP-19', 'STEP-20']) },
  { code: 'TPL-ERP-1.0', name: 'ERP / Core Banking Workflow', version: '1.0', auditTypeCode: 'ERP',
    steps: sub(['STEP-01', 'STEP-02', 'STEP-03', 'STEP-09', 'STEP-10', 'STEP-11', 'STEP-14', 'STEP-15', 'STEP-16', 'STEP-17', 'STEP-18', 'STEP-19', 'STEP-20']) },
  { code: 'TPL-DR-1.0', name: 'DR / BCP Workflow', version: '1.0', auditTypeCode: 'DR',
    steps: sub(['STEP-01', 'STEP-02', 'STEP-03', 'STEP-12', 'STEP-14', 'STEP-15', 'STEP-16', 'STEP-17', 'STEP-18', 'STEP-19', 'STEP-20']) },
  { code: 'TPL-DPA-1.0', name: 'Kenya DPA Compliance Workflow', version: '1.0', auditTypeCode: 'DPA',
    steps: sub(['STEP-01', 'STEP-02', 'STEP-03', 'STEP-13', 'STEP-14', 'STEP-15', 'STEP-16', 'STEP-17', 'STEP-18', 'STEP-19', 'STEP-20']) },
];
