import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

const prisma = new PrismaClient();
const hashPw = (pw) => crypto.createHash('sha256').update('saos:' + pw).digest('hex');

// Generate a strong, human-typable password: 4 groups of 5 alnum chars, separated by '-'.
// ~24 chars, ~120 bits entropy from URL-safe alphabet. Avoids ambiguous 0/O/1/l/I.
function generateStrongPassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const groups = 4;
  const groupLen = 5;
  const bytes = crypto.randomBytes(groups * groupLen);
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  const parts = [];
  for (let i = 0; i < groups; i++) parts.push(chars.slice(i * groupLen, (i + 1) * groupLen).join(''));
  return parts.join('-');
}

async function sendAdminCredentialsEmail({ to, name, password, appBaseUrl }) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || 'no-reply@saos.local';
  if (!host || !user || !pass) {
    console.warn('[seed] SMTP not configured — admin password NOT emailed. See admin-credentials.txt.');
    return false;
  }
  const transporter = nodemailer.createTransport({
    host, port, secure: port === 465, auth: { user, pass },
  });
  const subject = 'SAOS Platform Administrator credentials';
  const loginUrl = `${appBaseUrl.replace(/\/+$/, '')}/login`;
  const text = [
    `Hello ${name},`,
    '',
    'A Platform Administrator account has been created for you on SAOS (Sacco Audit OS).',
    '',
    `  Email:    ${to}`,
    `  Password: ${password}`,
    '',
    `Sign in:    ${loginUrl}`,
    '',
    'Please sign in and change this password immediately from the admin user settings.',
    'This message contains a one-time generated password. Do not share it.',
    '',
    '— SAOS',
  ].join('\n');
  const html = `
    <p>Hello ${name},</p>
    <p>A <b>Platform Administrator</b> account has been created for you on <b>SAOS (Sacco Audit OS)</b>.</p>
    <table style="border-collapse:collapse;font-family:Menlo,Consolas,monospace;font-size:14px">
      <tr><td style="padding:4px 12px 4px 0">Email</td><td><b>${to}</b></td></tr>
      <tr><td style="padding:4px 12px 4px 0">Password</td><td><b>${password}</b></td></tr>
    </table>
    <p>Sign in: <a href="${loginUrl}">${loginUrl}</a></p>
    <p>Please sign in and <b>change this password immediately</b>. This message contains a one-time generated password &mdash; do not share it.</p>
    <p>&mdash; SAOS</p>
  `;
  await transporter.sendMail({ from, to, subject, text, html });
  return true;
}


const evidenceRequests = [
  ['ER-A-01', 'A', 'MUST', 'Organisation chart (current)', 'HR'],
  ['ER-A-02', 'A', 'MUST', 'IT / Security org chart', 'ICT'],
  ['ER-A-03', 'A', 'MUST', 'Board & ICT/Risk Committee charters', 'Company Sec'],
  ['ER-A-04', 'A', 'MUST', 'Last 12 months ICT/Risk Committee minutes', 'Company Sec'],
  ['ER-A-05', 'A', 'MUST', 'Strategic plan & ICT strategy', 'CEO/ICT'],
  ['ER-A-06', 'A', 'MUST', 'Risk register (enterprise & ICT)', 'Risk'],
  ['ER-A-07', 'A', 'SHOULD', 'Board pack samples', 'Company Sec'],
  ['ER-B-01', 'B', 'MUST', 'Information Security Policy', 'ICT/Risk'],
  ['ER-B-02', 'B', 'MUST', 'Acceptable Use Policy', 'HR/ICT'],
  ['ER-B-03', 'B', 'MUST', 'Access Control / Identity Mgmt Policy', 'ICT'],
  ['ER-B-04', 'B', 'MUST', 'Change Management Policy & Procedure', 'ICT'],
  ['ER-B-05', 'B', 'MUST', 'Incident Response Plan', 'ICT/Risk'],
  ['ER-B-06', 'B', 'MUST', 'Backup & Recovery Policy', 'ICT'],
  ['ER-B-07', 'B', 'MUST', 'Business Continuity & DR Plan', 'Risk'],
  ['ER-B-08', 'B', 'MUST', 'Data Protection Policy', 'DPO'],
  ['ER-B-09', 'B', 'MUST', 'Data Retention & Disposal Schedule', 'DPO'],
  ['ER-B-10', 'B', 'MUST', 'Vendor Management Policy', 'Procurement'],
  ['ER-B-11', 'B', 'MUST', 'Patch & Vulnerability Management Procedure', 'ICT'],
  ['ER-B-12', 'B', 'MUST', 'Logging & Monitoring Standard', 'ICT'],
  ['ER-B-15', 'B', 'MUST', 'HR JML Procedure', 'HR/ICT'],
  ['ER-B-16', 'B', 'MUST', 'Physical Security Policy', 'Admin'],
  ['ER-C-01', 'C', 'MUST', 'ODPC controller registration certificate', 'DPO'],
  ['ER-C-02', 'C', 'MUST', 'DPO appointment letter & qualifications', 'DPO'],
  ['ER-C-03', 'C', 'MUST', 'Privacy Notice (member-facing)', 'DPO'],
  ['ER-C-04', 'C', 'MUST', 'Records of Processing Activities (ROPA)', 'DPO'],
  ['ER-C-06', 'C', 'MUST', 'Data subject rights register & samples', 'DPO'],
  ['ER-C-07', 'C', 'MUST', 'DPIAs performed', 'DPO'],
  ['ER-C-08', 'C', 'MUST', 'Cross-border transfer assessments', 'DPO'],
  ['ER-C-09', 'C', 'MUST', 'Breach register (since DPA effective date)', 'DPO'],
  ['ER-C-10', 'C', 'MUST', 'Data Processing Agreements with all processors', 'DPO/Legal'],
  ['ER-D-01', 'D', 'MUST', 'AD user export (active) — pseudonymised', 'ICT'],
  ['ER-D-02', 'D', 'MUST', 'Privileged accounts list (incl. service accts)', 'ICT'],
  ['ER-D-03', 'D', 'MUST', 'ERP user list with roles/permission sets', 'ICT/ERP'],
  ['ER-D-04', 'D', 'MUST', 'SQL Server logins & roles', 'DBA'],
  ['ER-D-05', 'D', 'MUST', 'Joiner sample (n=10, last 12 months)', 'HR'],
  ['ER-D-06', 'D', 'MUST', 'Mover sample (n=10)', 'HR'],
  ['ER-D-07', 'D', 'MUST', 'Leaver sample (n=10)', 'HR'],
  ['ER-D-08', 'D', 'MUST', 'Last access recertification report', 'ICT'],
  ['ER-D-09', 'D', 'MUST', 'MFA enforcement evidence (admin & remote)', 'ICT'],
  ['ER-E-01', 'E', 'MUST', 'Change tickets sample (n=25, last 6 months)', 'ICT'],
  ['ER-E-02', 'E', 'MUST', 'Emergency change log', 'ICT'],
  ['ER-E-03', 'E', 'MUST', 'Patch status report (servers + endpoints)', 'ICT'],
  ['ER-E-05', 'E', 'MUST', 'ERP release/customisation log', 'ERP partner'],
  ['ER-F-01', 'F', 'MUST', 'Incident register (12 months)', 'ICT'],
  ['ER-F-02', 'F', 'MUST', 'Last IR test / tabletop report', 'Risk'],
  ['ER-F-03', 'F', 'MUST', 'SIEM/log architecture diagram', 'ICT'],
  ['ER-F-04', 'F', 'MUST', 'Sample of ERP/AD/firewall logs (read-only export)', 'ICT'],
  ['ER-G-01', 'G', 'MUST', 'Backup schedule & retention', 'ICT'],
  ['ER-G-02', 'G', 'MUST', 'Last 90 days backup job reports', 'ICT'],
  ['ER-G-03', 'G', 'MUST', 'Last DR / restore test report', 'ICT/Risk'],
  ['ER-G-04', 'G', 'MUST', 'BIA document (current)', 'Risk'],
  ['ER-G-05', 'G', 'MUST', 'RTO/RPO catalogue', 'Risk'],
  ['ER-H-01', 'H', 'MUST', 'Network architecture diagram (current)', 'Network'],
  ['ER-H-02', 'H', 'MUST', 'Firewall rule export', 'Network'],
  ['ER-H-03', 'H', 'MUST', 'VPN config & user list', 'Network'],
  ['ER-H-04', 'H', 'MUST', 'Wireless config (SSIDs, segmentation)', 'Network'],
  ['ER-I-01', 'I', 'MUST', 'ERP version, build, license info', 'ERP partner'],
  ['ER-I-02', 'I', 'MUST', 'ERP Permission Sets export', 'ERP'],
  ['ER-I-03', 'I', 'MUST', 'Change Log Setup screenshot + sample report', 'ERP'],
  ['ER-I-04', 'I', 'MUST', 'Posting setups (general, customer, vendor, bank)', 'Finance'],
  ['ER-I-05', 'I', 'MUST', 'No. Series setup', 'Finance'],
  ['ER-I-06', 'I', 'MUST', 'Loan portfolio extract (pseudonymised)', 'Finance'],
  ['ER-I-07', 'I', 'MUST', 'Interest accrual configuration', 'Finance'],
  ['ER-I-08', 'I', 'MUST', 'Bank reconciliation samples (n=3 months)', 'Finance'],
  ['ER-I-09', 'I', 'MUST', 'Trial balance & period-close evidence', 'Finance'],
  ['ER-J-01', 'J', 'MUST', 'Mobile app build (test) + API documentation', 'ICT'],
  ['ER-J-02', 'J', 'MUST', 'USSD menu flow & test environment', 'ICT'],
  ['ER-J-03', 'J', 'MUST', 'Mobile-money integration credentials (sandbox)', 'ICT/Finance'],
  ['ER-K-01', 'K', 'MUST', 'Vendor register (critical service providers)', 'Procurement'],
  ['ER-K-02', 'K', 'MUST', 'Contracts with security clauses (sample n=10)', 'Legal'],
  ['ER-K-03', 'K', 'MUST', 'Latest SOC 2 / ISO 27001 reports for cloud providers', 'Procurement'],
  ['ER-L-01', 'L', 'MUST', 'Background check policy', 'HR'],
  ['ER-L-02', 'L', 'MUST', 'Confidentiality / NDA template', 'HR'],
  ['ER-L-03', 'L', 'MUST', 'Security awareness training records', 'HR/ICT'],
  ['ER-M-01', 'M', 'MUST', 'Server room access log (sample)', 'Admin'],
  ['ER-M-02', 'M', 'MUST', 'CCTV retention schedule', 'Admin'],
];

const authorities = [
  ['AUTH-DPA-2019', 'Kenya Data Protection Act 2019', 'Act No. 24 of 2019', 'Regulation'],
  ['AUTH-ODPC-REGS-2021', 'ODPC Regulations 2021', 'General, Complaints, Registration', 'Regulation'],
  ['AUTH-SASRA-2008', 'Sacco Societies Act 2008 + Regs 2010', 'SASRA prudential & operational', 'Regulation'],
  ['AUTH-CMCA-2018', 'Computer Misuse and Cybercrimes Act 2018', 'Act No. 5 of 2018', 'Regulation'],
  ['AUTH-POCAMLA-2009', 'Proceeds of Crime and AML Act 2009', 'AML / KYC', 'Regulation'],
  ['AUTH-ISO27001', 'ISO/IEC 27001:2022', 'Information security management', 'Standard'],
  ['AUTH-ISO27701', 'ISO/IEC 27701:2019', 'Privacy information management', 'Standard'],
  ['AUTH-ISO22301', 'ISO/IEC 22301:2019', 'Business continuity', 'Standard'],
  ['AUTH-NIST-CSF', 'NIST Cybersecurity Framework v2.0', 'GV/ID/PR/DE/RS/RC functions', 'Standard'],
  ['AUTH-NIST-80053', 'NIST SP 800-53 r5', 'Security & privacy controls', 'Standard'],
  ['AUTH-COBIT', 'COBIT 2019', 'Governance & management of enterprise IT', 'Standard'],
  ['AUTH-CIS-V8', 'CIS Controls v8.1', 'Critical security controls', 'Standard'],
  ['AUTH-OWASP', 'OWASP ASVS / WSTG / MASVS / API Top 10', 'Application security', 'Standard'],
  ['AUTH-MITRE', 'MITRE ATT&CK', 'Adversary tactics & techniques', 'Standard'],
];

const crosswalk = [
  { id: 'G1', cat: '1', domain: 'IT/Risk governance & Board oversight', dpa: 's.24', sasra: 'Risk-based supervision', iso27001: 'A.5.1, A.5.2, A.5.3', csf: 'GV.OC, GV.RM, GV.OV', nist80053: 'PM-1, PM-9', cobit: 'EDM01, EDM02, APO01', cis: '14.1, 14.9' },
  { id: 'P1', cat: '2', domain: 'DPO designation', dpa: 's.24', iso27701: '6.3', iso27001: 'A.5.1', csf: 'GV.RR', cobit: 'APO01' },
  { id: 'P2', cat: '2', domain: 'Lawful basis & consent', dpa: 's.25, s.30, s.32', sasra: 'KYC under POCAMLA', iso27701: '7.2', iso27001: 'A.5.34', csf: 'GV.OC' },
  { id: 'P3', cat: '2', domain: 'Privacy notice & transparency', dpa: 's.29', iso27701: '7.3.2', iso27001: 'A.5.34', csf: 'GV.OC' },
  { id: 'P4', cat: '2', domain: 'Data subject rights', dpa: 's.26', iso27701: '7.3.3-7.3.10', iso27001: 'A.5.34', csf: 'GV.OC' },
  { id: 'P6', cat: '2', domain: 'DPIA', dpa: 's.31', iso27701: '7.2.5', csf: 'ID.RA', nist80053: 'RA-8', cobit: 'APO12' },
  { id: 'P8', cat: '2', domain: 'Controller-processor obligations', dpa: 's.42', iso27701: '8.5', iso27001: 'A.5.19, A.5.20', csf: 'GV.SC', nist80053: 'SR-3', cobit: 'APO10' },
  { id: 'P9', cat: '2', domain: 'Cross-border transfers', dpa: 's.48-50', iso27701: '7.5', iso27001: 'A.5.34', csf: 'GV.OC', nist80053: 'AC-21' },
  { id: 'P10', cat: '2', domain: 'Personal-data breach notification', dpa: 's.43', iso27701: '6.13', iso27001: 'A.5.24, A.5.25, A.5.26', csf: 'RS.CO', nist80053: 'IR-6', cobit: 'DSS02' },
  { id: 'I1', cat: '3', domain: 'Identity lifecycle (JML)', dpa: 's.41', iso27001: 'A.5.16, A.5.17, A.5.18', csf: 'PR.AA', nist80053: 'AC-2', cobit: 'DSS05.04', cis: '5, 6' },
  { id: 'I2', cat: '3', domain: 'Authentication & MFA', dpa: 's.41', iso27001: 'A.5.17, A.8.2, A.8.5', csf: 'PR.AA-03', nist80053: 'IA-2, IA-5', cis: '6' },
  { id: 'I3', cat: '3', domain: 'Privileged access', dpa: 's.41', iso27001: 'A.8.2', csf: 'PR.AA-05', nist80053: 'AC-6, AC-17', cis: '6.7, 6.8' },
  { id: 'I5', cat: '3', domain: 'Segregation of duties', sasra: 'Internal-control expectations', iso27001: 'A.5.3', csf: 'PR.AA-05', nist80053: 'AC-5', cobit: 'APO13, DSS06' },
  { id: 'C1', cat: '4', domain: 'Change control & approvals', dpa: 's.41', iso27001: 'A.8.32', csf: 'PR.IR-04', nist80053: 'CM-3, CM-4', cobit: 'BAI06', cis: '4' },
  { id: 'C3', cat: '4', domain: 'Patch & vulnerability mgmt', dpa: 's.41', iso27001: 'A.8.8', csf: 'ID.RA-01, PR.PS-02', nist80053: 'RA-5, SI-2', cobit: 'DSS05.02', cis: '7' },
  { id: 'C5', cat: '4', domain: 'EOL / unsupported software', dpa: 's.41', sasra: 'Operational risk', iso27001: 'A.8.8', csf: 'PR.PS-02', nist80053: 'SI-2', cobit: 'BAI06', cis: '2.2' },
  { id: 'O1', cat: '5', domain: 'Logging', dpa: 's.41, s.44', iso27001: 'A.8.15', csf: 'DE.CM', nist80053: 'AU-2, AU-3, AU-12', cobit: 'DSS01.03', cis: '8' },
  { id: 'O3', cat: '5', domain: 'Monitoring / detection (SIEM)', iso27001: 'A.8.16', csf: 'DE.CM', nist80053: 'SI-4', cobit: 'DSS05.07', cis: '13' },
  { id: 'IR1', cat: '6', domain: 'IR plan & playbooks', dpa: 's.43', sasra: 'Operational risk reporting', cmca: 's.20', iso27001: 'A.5.24, A.5.26, A.5.27', csf: 'RS.MA', nist80053: 'IR-1, IR-8', cobit: 'DSS02, DSS03' },
  { id: 'IR3', cat: '6', domain: 'Personal-data breach (72h)', dpa: 's.43', iso27001: 'A.5.26', csf: 'RS.CO', nist80053: 'IR-6' },
  { id: 'B1', cat: '7', domain: 'BIA', iso22301: '8.2', iso27001: 'A.5.30', csf: 'GV.RM, ID.BE', nist80053: 'CP-2', cobit: 'DSS04' },
  { id: 'B2', cat: '7', domain: 'BCP / DR plans', dpa: 's.41, s.44', sasra: 'Operational continuity', iso22301: '8.4', iso27001: 'A.5.29, A.5.30', csf: 'RC.RP', nist80053: 'CP-2, CP-7', cobit: 'DSS04' },
  { id: 'B3', cat: '7', domain: 'Backup integrity & isolation', dpa: 's.41', iso22301: '8.4', iso27001: 'A.8.13', csf: 'PR.DS-11', nist80053: 'CP-9', cobit: 'DSS04.07' },
  { id: 'B4', cat: '7', domain: 'Restore testing', dpa: 's.41', iso22301: '8.5', iso27001: 'A.8.13', csf: 'RC.RP-04', nist80053: 'CP-4', cobit: 'DSS04.07' },
  { id: 'N1', cat: '8', domain: 'Network segmentation', dpa: 's.41', iso27001: 'A.8.22', csf: 'PR.IR-01', nist80053: 'SC-7', cobit: 'DSS05.02', cis: '12' },
  { id: 'A2', cat: '9', domain: 'Web app security', dpa: 's.41', iso27001: 'A.8.26', csf: 'PR.PS', nist80053: 'SA-11', owasp: 'OWASP Top 10, WSTG, ASVS', cobit: 'BAI03' },
  { id: 'A3', cat: '9', domain: 'API security', dpa: 's.41', iso27001: 'A.8.26', csf: 'PR.PS', nist80053: 'SA-11', owasp: 'OWASP API Top 10', cobit: 'BAI03' },
  { id: 'A4', cat: '9', domain: 'Mobile app security', dpa: 's.41', iso27001: 'A.8.26', csf: 'PR.PS', nist80053: 'SA-11', owasp: 'MASVS, MASTG', cobit: 'BAI03' },
  { id: 'A5', cat: '9', domain: 'Cryptography', dpa: 's.41', iso27001: 'A.8.24', csf: 'PR.DS-01, PR.DS-02', nist80053: 'SC-12, SC-13, SC-28', owasp: 'ASVS V6', cobit: 'DSS05' },
  { id: 'E1', cat: '10', domain: 'ERP permission sets / SoD', dpa: 's.41', sasra: 'Internal control over financial reporting', iso27001: 'A.5.3, A.8.2', csf: 'PR.AA-05', nist80053: 'AC-5, AC-6', cobit: 'DSS06' },
  { id: 'E2', cat: '10', domain: 'ERP Change Log', dpa: 's.41, s.44', iso27001: 'A.8.15', csf: 'DE.CM-09', nist80053: 'AU-2, AU-12', cobit: 'DSS06' },
  { id: 'E5', cat: '10', domain: 'Reconciliations (GL/Bank/MM)', sasra: 'Financial integrity', iso27001: 'A.8.32', csf: 'DE.AE', nist80053: 'AU-6, SI-7', cobit: 'DSS06' },
  { id: 'V1', cat: '11', domain: 'Vendor risk assessment', dpa: 's.42', sasra: 'Outsourcing oversight', iso27001: 'A.5.19, A.5.20', csf: 'GV.SC', nist80053: 'SR-3', cobit: 'APO10' },
  { id: 'Ph1', cat: '12', domain: 'Server-room access', dpa: 's.41', iso27001: 'A.7.1, A.7.2, A.7.3', csf: 'PR.AA-06', nist80053: 'PE-2, PE-3' },
  { id: 'H4', cat: '13', domain: 'Security awareness training', dpa: 's.41', iso27001: 'A.6.3', csf: 'PR.AT', nist80053: 'AT-2', cobit: 'APO07' },
  { id: 'AF1', cat: '14', domain: 'KYC / CDD', pocamla: 'full Act', sasra: 'KYC expectations', iso27001: 'A.5.1', csf: 'GV.OC', cobit: 'DSS06' },
  { id: 'Cy4', cat: '15', domain: 'Auditor authorisation for testing', cmca: 's.14/16 statutory defence' },
];

const auditTypes = [
  ['FULL', 'Full Cybersecurity & Systems Audit', 'End-to-end audit covering governance, ITGC, infrastructure, ERP, DR/BCP, DPA compliance.', 90],
  ['GOV', 'Governance & Compliance Review', 'Board-level governance, ICT governance, risk management, regulatory compliance.', 30],
  ['ITGC', 'IT General Controls Audit', 'Access, change, operations, backup, computer operations.', 45],
  ['VAPT', 'Vulnerability & Penetration Test', 'External & internal VA, web/API/mobile pentest.', 30],
  ['ERP', 'ERP / Core Banking Review', 'ERP configuration, SoD, posting setup, data integrity.', 45],
  ['DR', 'DR / BCP Audit', 'BIA, BCP, DR, backup integrity, restore testing.', 30],
  ['DPA', 'Kenya Data Protection Act Compliance Audit', 'DPA 2019 + ODPC regulations: registration, lawful basis, ROPA, DPIA, DSR, breach.', 45],
];

const cl = (...items) => items.map(([id, text, mandatory]) => ({ id, text, mandatory: mandatory !== false }));

const FULL_STEPS = [
  // ========== MODULE 01: ENGAGEMENT SETUP ==========
  { order: 1, code: 'STEP-01', title: 'Initialise client & engagement', module: '01',
    description: 'Create or select the client tenant, allocate an engagement code, set the audit period, assign the partner and manager, and seed the high-level scope. This is the legal & operational birth of the audit; nothing downstream is valid without it.',
    ownerRole: 'Manager',
    checklist: cl(
      ['c1', 'Client record exists in CRM (use existing if matching name+registration)'],
      ['c2', 'Client legal name, registration number and jurisdiction captured'],
      ['c3', 'Client sector recorded (SACCO / Bank / MFI / Other)'],
      ['c4', 'Primary client contact (CEO/CIO) name + email + phone captured'],
      ['c5', 'Secondary contact (DPO / Risk / Finance) captured'],
      ['c6', 'Engagement code allocated (format: ENG-{CLIENTCODE}-{YYYY})'],
      ['c7', 'Engagement type selected (Full / GOV / ITGC / VAPT / ERP / DR / DPA)'],
      ['c8', 'Audit period start date captured'],
      ['c9', 'Audit period end date captured'],
      ['c10', 'Engagement Partner assigned (must hold Partner role)'],
      ['c11', 'Audit Manager assigned (must hold Manager role)'],
      ['c12', 'Lead Auditor assigned'],
      ['c13', 'QA Reviewer assigned (cannot be same person as Lead Auditor)'],
      ['c14', 'Independence & conflict-of-interest declaration signed by all team members'],
      ['c15', 'Client written engagement letter executed (countersigned)'],
      ['c16', 'Engagement workflow template instantiated (steps populated)']
    ),
    validation: 'Engagement.code unique; clientId, partner, manager, periodStart<periodEnd, templateId all populated; engagementSteps count = template steps count.',
    completionCriteria: 'Engagement record exists with client, period, partner, manager, lead auditor, QA reviewer, signed engagement letter, signed independence declarations, and instantiated workflow steps.',
    estimatedHours: 4 },

  { order: 2, code: 'STEP-02', title: 'Define scope, objectives & constraints', module: '01',
    description: 'Document the precise audit scope statement, in-scope and out-of-scope systems, objectives mapped to standards, regulatory drivers, constraints, deliverables, and the auditor authorisation letter required for any technical testing under CMCA s.14/16.',
    ownerRole: 'Manager', prerequisites: 'STEP-01',
    checklist: cl(
      ['c1', 'Scope statement drafted (1-2 paragraphs, plain English)'],
      ['c2', 'In-scope business processes listed (membership, lending, deposits, M-Banking, payroll)'],
      ['c3', 'In-scope systems listed (ERP/Core Banking, AD, M365, SQL, M-Banking, USSD, mobile-money switch)'],
      ['c4', 'In-scope locations listed (HO, branches, DC/DR sites)'],
      ['c5', 'Out-of-scope items explicitly listed and justified'],
      ['c6', 'Audit period start/end re-confirmed and matches engagement record'],
      ['c7', 'Objectives mapped to ISO 27001:2022'],
      ['c8', 'Objectives mapped to NIST CSF v2.0 functions (GV/ID/PR/DE/RS/RC)'],
      ['c9', 'Objectives mapped to COBIT 2019 domains'],
      ['c10', 'Objectives mapped to CIS Controls v8.1'],
      ['c11', 'Regulatory drivers listed (DPA 2019, ODPC Regs 2021, SASRA, CMCA 2018, POCAMLA)'],
      ['c12', 'Standards & methods listed (OWASP ASVS/WSTG/MASVS/API Top 10, MITRE ATT&CK)'],
      ['c13', 'Materiality & sampling thresholds defined (sample sizes, confidence)'],
      ['c14', 'Reporting deliverables listed (Exec, Technical, Risk Register, Compliance, Remediation, Retest)'],
      ['c15', 'Constraints documented (downtime windows, blackout periods, change-freeze)'],
      ['c16', 'Communication protocol agreed (weekly status, escalation matrix)'],
      ['c17', 'Auditor authorisation letter (CMCA s.14/16 statutory defence) signed BEFORE any technical testing', false]
    ),
    validation: 'Scope, objectives, regulatory drivers, materiality and deliverables all populated on engagement record. Authorisation letter uploaded if VAPT/STEP-07/08 are in scope.',
    completionCriteria: 'Scope and objectives recorded on engagement; CMCA authorisation letter on file if technical testing is in scope.',
    estimatedHours: 6 },

  { order: 3, code: 'STEP-03', title: 'Generate evidence request list (PBC)', module: '01',
    description: 'Issue the Prepared-By-Client (PBC) evidence request register covering ER-A through ER-M (governance, policies, DPA, identity, change, incidents, backup/DR, network, ERP, mobile, vendor, HR, physical). Track ownership and submission deadlines.',
    ownerRole: 'Auditor', prerequisites: 'STEP-02',
    checklist: cl(
      ['c1', 'ER-A (Governance) requests issued — org charts, charters, minutes, strategy, risk register'],
      ['c2', 'ER-B (Policies) requests issued — Infosec, AUP, Access, Change, IR, Backup, BCP, DPA, Retention, Vendor, Patch, Logging, JML, Physical'],
      ['c3', 'ER-C (DPA) requests issued — ODPC cert, DPO letter, Privacy Notice, ROPA, DSR register, DPIAs, transfers, breach register, DPAs'],
      ['c4', 'ER-D (Identity) requests issued — AD export, privileged list, ERP users, SQL logins, JML samples (n=10 each), recert report, MFA evidence'],
      ['c5', 'ER-E (Change) requests issued — change tickets (n=25), emergency change log, patch report, ERP release log'],
      ['c6', 'ER-F (Incidents) requests issued — incident register, IR test report, SIEM diagram, log samples'],
      ['c7', 'ER-G (Backup/DR) requests issued — schedule, 90d job reports, DR test report, BIA, RTO/RPO catalogue'],
      ['c8', 'ER-H (Network) requests issued — diagram, firewall ruleset, VPN config, wireless config'],
      ['c9', 'ER-I (ERP) requests issued — version, permission sets, Change Log Setup, posting setup, No. Series, loan extract, interest config, bank recs, TB'],
      ['c10', 'ER-J (Mobile/USSD) requests issued — mobile build, USSD flow, sandbox creds'],
      ['c11', 'ER-K (Vendor) requests issued — vendor register, contracts (n=10), SOC2/ISO reports'],
      ['c12', 'ER-L (HR/Awareness) requests issued — background check policy, NDA, training records'],
      ['c13', 'ER-M (Physical) requests issued — server room access log, CCTV retention'],
      ['c14', 'Single client owner assigned per ER-letter (avoid orphaned requests)'],
      ['c15', 'Submission deadline agreed and recorded per request'],
      ['c16', 'Submission portal / SFTP / email channel agreed and tested'],
      ['c17', 'Evidence request register issued to client in writing'],
      ['c18', 'Receipt acknowledged by client lead in writing']
    ),
    validation: 'All MUST evidence requests across ER-A to ER-M issued; each has owner + deadline; client acknowledged receipt.',
    completionCriteria: 'Evidence request register issued to client with owners, deadlines and acknowledgement.',
    estimatedHours: 4 },

  // ========== MODULE 03: GOVERNANCE & ITGC ==========
  { order: 4, code: 'STEP-04', title: 'Governance & ICT governance review', module: '03',
    description: 'Test Board oversight of ICT and security risk; ICT/Risk Committee operation; charters; ICT strategy alignment; enterprise & ICT risk register currency. Maps to crosswalk G1, NIST CSF GV.OC/GV.RM/GV.OV, ISO 27001 A.5.1-5.3, COBIT EDM01/02/APO01.',
    ownerRole: 'Auditor', prerequisites: 'STEP-03',
    evidenceRefs: 'ER-A-01,ER-A-02,ER-A-03,ER-A-04,ER-A-05,ER-A-06,ER-A-07',
    checklist: cl(
      ['c1', 'Organisation chart (current) reviewed; reporting lines for CIO/CISO/DPO clear'],
      ['c2', 'IT/Security org chart reviewed; CISO independence from CIO assessed'],
      ['c3', 'Board charter inspected — does it address ICT & cyber risk oversight?'],
      ['c4', 'ICT/Risk Committee charter inspected — quorum, frequency, escalation, reporting line to Board'],
      ['c5', 'ICT/Risk Committee composition includes at least one member with ICT/cyber competence'],
      ['c6', 'Last 12 months ICT/Risk Committee minutes obtained and read end-to-end'],
      ['c7', 'Cyber/ICT risk discussed in ≥ 75% of meetings (note exception count)'],
      ['c8', 'Significant incidents formally escalated to Board (sample any from incident register)'],
      ['c9', 'Strategic plan inspected; ICT strategy alignment mapped to business objectives'],
      ['c10', 'ICT strategy approved by Board within last 24 months'],
      ['c11', 'Enterprise risk register obtained; ICT/cyber/DPA risks present'],
      ['c12', 'Risk register reviewed/updated in last 6 months'],
      ['c13', 'Each top-10 risk has owner, inherent score, controls, residual score, treatment'],
      ['c14', 'Risk appetite statement exists and approved by Board'],
      ['c15', 'KRIs reported to Board (sample 3 — verify thresholds & actions when breached)'],
      ['c16', 'Tone-from-the-top evidence (CEO/Chair statement on infosec/privacy)', false],
      ['c17', 'Insurance — cyber/PI cover in force; sums insured documented', false],
      ['c18', 'Internal audit ICT coverage in last 24 months reviewed'],
      ['c19', 'External audit management letter ICT comments reviewed'],
      ['c20', 'Findings drafted (or NIL noted) for governance gaps with citations to ISO 27001 A.5.1-5.3, NIST GV, COBIT EDM01']
    ),
    validation: 'All MUST checks completed; all gaps either remediated or recorded as findings with severity.',
    completionCriteria: 'Governance working paper signed by Manager; findings (or formal NIL) recorded with authority citations.',
    estimatedHours: 16 },

  { order: 5, code: 'STEP-05', title: 'ITGC review (Access, Change, Operations, JML, MFA, Backup)', module: '03',
    description: 'Test the IT general controls that the ERP and supporting systems rely on: identity lifecycle (joiners/movers/leavers), authentication & MFA, privileged access, segregation of duties, change management, patch & vulnerability mgmt, batch/job operations, monitoring, and backup operations. Maps to I1-I3, I5, C1, C3, C5, O1-O3, B3-B4.',
    ownerRole: 'Auditor', prerequisites: 'STEP-04',
    evidenceRefs: 'ER-D-01,ER-D-02,ER-D-03,ER-D-05,ER-D-06,ER-D-07,ER-D-08,ER-D-09,ER-E-01,ER-E-02,ER-E-03,ER-E-05,ER-G-01,ER-G-02,ER-B-03,ER-B-04,ER-B-11,ER-B-12,ER-B-15',
    checklist: cl(
      // Policies & procedures
      ['c1', 'Access Control / Identity Mgmt Policy obtained, current (≤24 months), Board/Mgmt approved'],
      ['c2', 'Change Management Policy obtained, current, includes emergency change path'],
      ['c3', 'Patch & Vulnerability Management Procedure obtained, defines SLAs by severity'],
      ['c4', 'Logging & Monitoring Standard obtained; defines log sources, retention, review cadence'],
      ['c5', 'HR JML procedure obtained; cross-references HRIS triggers to ICT actions'],
      // Joiners
      ['c6', 'Joiner sample (n=10) tested: HR onboarding form → ticket → AD/ERP account → manager approval → access matches role'],
      ['c7', 'Joiner accounts created only after signed AUP & confidentiality undertaking'],
      ['c8', 'Joiner default password forced-change at first login'],
      // Movers
      ['c9', 'Mover sample (n=10) tested: HR change form → access reassessed → old access removed → new access approved'],
      ['c10', 'Movers retain only role-appropriate access (no accumulation)'],
      // Leavers
      ['c11', 'Leaver sample (n=10) tested: HR exit ticket → AD disabled within 24h of last working day'],
      ['c12', 'Leavers ERP/Mobile/VPN/email all disabled within 24h'],
      ['c13', 'Leaver accounts not re-enabled or shared'],
      // Privileged
      ['c14', 'Privileged accounts list (Domain Admins, SUPER, sa, root) reviewed; count justified'],
      ['c15', 'Each privileged account has named owner, business justification, and review date'],
      ['c16', 'Privileged access uses separate named accounts (not shared)'],
      ['c17', 'Privileged sessions logged and monitored'],
      // Authentication / MFA
      ['c18', 'MFA enforced on all admin accounts (AD, ERP, SQL, Cloud, VPN) — screenshots'],
      ['c19', 'MFA enforced on all remote access (VPN, M365, Citrix)'],
      ['c20', 'Password policy meets baseline (length ≥ 12, complexity, lockout, history)'],
      ['c21', 'Service accounts inventoried; non-interactive; passwords vaulted; rotated'],
      // Recertification
      ['c22', 'Last access recertification report reviewed; coverage ≥ 95% of users'],
      ['c23', 'Recertification frequency ≥ semi-annual for privileged, annual for others'],
      ['c24', 'Recertification exceptions remediated and re-evidenced'],
      // SoD
      ['c25', 'SoD matrix exists for ERP roles (request vs approve, post vs reconcile, admin vs user)'],
      ['c26', 'SoD conflicts identified are mitigated or accepted with compensating controls'],
      // Change
      ['c27', 'Change tickets sample (n=25) tested: ticket → CAB approval → test evidence → deployment → post-implementation review'],
      ['c28', 'Emergency changes follow defined path with retro-approval within SLA'],
      ['c29', 'Production changes tied to approved release notes (especially ERP customisations)'],
      // Patch & Vuln
      ['c30', 'Patch status report reviewed: critical patches applied within SLA (typically ≤14 days)'],
      ['c31', 'Unsupported / EOL software identified; risk acceptance documented'],
      ['c32', 'Vulnerability scan cadence ≥ monthly; tickets opened for highs/criticals'],
      // Operations / monitoring
      ['c33', 'Batch/job schedule reviewed (interest accrual, end-of-day, period-close, backups)'],
      ['c34', 'Job failure handling documented; sample failures show root cause + rerun evidence'],
      ['c35', 'SIEM/log aggregation present; ERP, AD, firewall logs ingested'],
      ['c36', 'Log retention ≥ 12 months (DPA s.44 evidence-of-integrity expectation)'],
      // Backup ops
      ['c37', 'Backup schedule reviewed against BIA RTO/RPO'],
      ['c38', '90 days of backup job reports sampled; success rate ≥ 95%; failures reworked'],
      ['c39', 'Off-site / immutable backup copy verified'],
      ['c40', 'Findings drafted (or NIL noted) for ITGC gaps with citations to ISO 27001 A.5.16-A.8.32, NIST CSF PR/DE, COBIT DSS05/06']
    ),
    validation: 'All sample testing executed; exceptions counted; sample sizes documented in working paper.',
    completionCriteria: 'ITGC working papers signed by Manager; sample evidence linked; findings with citations recorded.',
    estimatedHours: 40 },

  // ========== MODULE 04: TECHNICAL TESTING ==========
  { order: 6, code: 'STEP-06', title: 'Infrastructure & network architecture review', module: '04',
    description: 'Validate the network architecture, segmentation between member-data zones and corporate zones, perimeter controls (firewall, IPS, WAF), VPN/remote access, wireless segmentation, and external attack surface. Maps to N1, ISO A.8.20-A.8.23, NIST PR.IR-01, CIS 12.',
    ownerRole: 'Auditor', prerequisites: 'STEP-03',
    evidenceRefs: 'ER-H-01,ER-H-02,ER-H-03,ER-H-04',
    checklist: cl(
      ['c1', 'Current network architecture diagram obtained and dated within 12 months'],
      ['c2', 'Diagram shows DC + DR + branches + cloud + mobile/USSD pathways'],
      ['c3', 'Diagram shows segmentation zones (member data, corporate, DMZ, OT, guest)'],
      ['c4', 'Diagram walked-through with network engineer; verbal vs documented match'],
      ['c5', 'Internet edge devices inventoried (FW model, firmware version, support status)'],
      ['c6', 'Firewall ruleset exported; total rule count noted'],
      ['c7', 'Any-Any rules identified; justified or flagged'],
      ['c8', 'Inbound rules to member-data zone limited to required ports/services'],
      ['c9', 'Outbound rules from member-data zone limited (egress filtering)'],
      ['c10', 'Stale rules (no hits ≥ 90 days) identified for cleanup'],
      ['c11', 'Rule-change approvals tied to change tickets (cross-ref STEP-05)'],
      ['c12', 'Default credentials on perimeter devices disabled'],
      ['c13', 'Management interfaces not exposed to internet'],
      ['c14', 'IPS/IDS enabled with current signatures'],
      ['c15', 'WAF deployed in front of internet-facing apps (M-Banking, member portal)'],
      ['c16', 'VPN config reviewed: protocol (IKEv2/SSTP/OpenVPN), encryption strength'],
      ['c17', 'VPN user list reviewed; leavers absent; MFA enforced'],
      ['c18', 'Wireless SSIDs inventoried; corporate SSID separate from guest; member-data SSID isolated or absent'],
      ['c19', 'Wireless authentication uses 802.1X / WPA3-Enterprise (no WPA2-PSK on corp)'],
      ['c20', 'External attack surface reviewed (open ports via Shodan-like passive recon)'],
      ['c21', 'DNS records reviewed for stale/dangling subdomains'],
      ['c22', 'TLS posture reviewed for public services (TLS 1.2+, strong ciphers)'],
      ['c23', 'Findings drafted (or NIL) with NIST PR.IR / ISO A.8.20-A.8.23 citations']
    ),
    validation: 'Diagram and ruleset both reviewed; segmentation tested; external surface enumerated.',
    completionCriteria: 'Network architecture working paper completed and signed.',
    estimatedHours: 24 },

  { order: 7, code: 'STEP-07', title: 'Vulnerability assessment (authenticated)', module: '04',
    description: 'Authenticated VA on internal servers, endpoints, network devices, and (where possible) ERP/SQL hosts. Validate findings, deduplicate, prioritise. Requires written authorisation under CMCA s.14/16.',
    ownerRole: 'Auditor', prerequisites: 'STEP-06',
    checklist: cl(
      ['c1', 'CMCA s.14/16 written authorisation letter held & dated for the test window'],
      ['c2', 'Target list signed by client (CIDR ranges, hostnames, exclusions)'],
      ['c3', 'Test windows agreed and recorded'],
      ['c4', 'Rollback / abort contact agreed (24x7)'],
      ['c5', 'Scanning credentials provisioned (read-only where possible)'],
      ['c6', 'Backups verified before scan (cross-ref STEP-05 c38)'],
      ['c7', 'Authenticated scan executed against servers'],
      ['c8', 'Authenticated scan executed against endpoints (sample)'],
      ['c9', 'Authenticated scan executed against network devices'],
      ['c10', 'Database (SQL) scan executed (CIS-aligned)'],
      ['c11', 'Web application scan executed (unauthenticated baseline)'],
      ['c12', 'Findings exported in machine-readable format (CSV/JSON)'],
      ['c13', 'Findings deduplicated across tools'],
      ['c14', 'False positives validated (manual re-test of top criticals/highs)'],
      ['c15', 'CVSS v3.1 scores verified; environmental score adjusted'],
      ['c16', 'EOL / unsupported software identified separately (crosswalk C5)'],
      ['c17', 'Default-credential findings flagged for immediate remediation'],
      ['c18', 'Internet-exposed criticals flagged for emergency change'],
      ['c19', 'VA report drafted with prioritised remediation list'],
      ['c20', 'Findings registered with authority citations (ISO A.8.8, NIST RA-5/SI-2, CIS 7)']
    ),
    validation: 'Authorisation present; scope respected; criticals validated; report deduplicated.',
    completionCriteria: 'VA report with prioritised, validated findings filed and registered as audit findings.',
    estimatedHours: 24 },

  { order: 8, code: 'STEP-08', title: 'Penetration testing (web / API / mobile / USSD)', module: '04',
    description: 'OWASP-aligned penetration testing under signed authorisation. Web (WSTG/ASVS), API (API Top 10), Mobile (MASVS/MASTG), USSD/mobile-money flows. Safe testing only; no destructive payloads; no member data exfiltration.',
    ownerRole: 'Auditor', prerequisites: 'STEP-07',
    evidenceRefs: 'ER-J-01,ER-J-02,ER-J-03',
    checklist: cl(
      ['c1', 'CMCA s.14/16 authorisation letter held for pentest window'],
      ['c2', 'Rules of Engagement (RoE) signed: scope, exclusions, hours, contacts, evidence handling'],
      ['c3', 'Member-data masking confirmed (no PII exfiltration; masked on transit)'],
      ['c4', 'Test accounts provisioned; tied to test member profiles only'],
      ['c5', 'Web app pentest executed against ASVS L2 baseline'],
      ['c6', 'OWASP Top 10 categories systematically tested (A01-A10)'],
      ['c7', 'Authentication & session management tested (login, logout, session fixation, brute-force)'],
      ['c8', 'Authorization tested (IDOR, BOLA, privilege escalation)'],
      ['c9', 'Input validation / injection tested (SQLi, XSS, SSRF, XXE, command injection)'],
      ['c10', 'Cryptographic failures tested (TLS, secret storage, JWT)'],
      ['c11', 'API pentest executed against OWASP API Top 10 (BOLA, BFLA, mass assignment, rate-limit)'],
      ['c12', 'Mobile pentest executed against MASVS L1 (storage, crypto, comms, platform, code, resilience)'],
      ['c13', 'USSD menu flow tested for input validation and session abuse'],
      ['c14', 'Mobile-money integration tested in sandbox (no real funds)'],
      ['c15', 'Each finding has reproduction steps, screenshots, and severity (CVSS v3.1)'],
      ['c16', 'Findings classified per CMCA risk to confidentiality/integrity/availability'],
      ['c17', 'No sensitive PII captured in evidence; redacted in screenshots'],
      ['c18', 'Test windows logged with timestamps and source IPs'],
      ['c19', 'Cleanup confirmed (test accounts disabled, test data removed)'],
      ['c20', 'Pentest report drafted; debrief scheduled with client engineering']
    ),
    validation: 'Authorisation present; scope respected; reproduction steps in every finding; PII not exfiltrated.',
    completionCriteria: 'Pentest report filed; findings registered with OWASP/ISO/NIST citations.',
    estimatedHours: 60 },

  // ========== MODULE 05: ERP / NAV DATA INTEGRITY ==========
  { order: 9, code: 'STEP-09', title: 'ERP / Core Banking configuration & access review', module: '05',
    description: 'Review the ERP/Core Banking platform configuration: version & support status, permission sets and SoD, Change Log Setup, posting setups, No. Series, customisation/release log. Maps to E1, E2, ISO A.5.3/A.8.2/A.8.15/A.8.32, NIST AC-5/AC-6/AU-2/AU-12, COBIT DSS06.',
    ownerRole: 'Auditor', prerequisites: 'STEP-05',
    evidenceRefs: 'ER-I-01,ER-I-02,ER-I-03,ER-I-04,ER-I-05,ER-D-03,ER-E-05',
    checklist: cl(
      ['c1', 'ERP product, version and build number documented'],
      ['c2', 'Support / EOL status documented (vendor lifecycle policy)'],
      ['c3', 'License type & user counts reconciled to actual users (no over-licensing)'],
      ['c4', 'Customisation / release log reviewed for the audit period'],
      ['c5', 'Test/UAT/Production environment separation verified'],
      ['c6', 'ERP user list export obtained; active vs disabled counts noted'],
      ['c7', 'ERP users reconciled to HR active employee list (orphans flagged)'],
      ['c8', 'SUPER / SECURITY / sysadmin equivalent users counted; justified per name'],
      ['c9', 'Permission Sets export reviewed; custom permission sets enumerated'],
      ['c10', 'Sensitive Permission Sets identified (Posting, Setup, User Mgmt, Customer/Member, Loan, Bank)'],
      ['c11', 'SoD matrix applied: request loan vs approve vs disburse vs post — conflicts logged'],
      ['c12', 'SoD: create customer vs approve KYC vs post journal — conflicts logged'],
      ['c13', 'SoD: create user vs assign permissions vs approve — conflicts logged'],
      ['c14', 'Change Log Setup screenshot inspected'],
      ['c15', 'Change Log enabled at company level (system-wide)'],
      ['c16', 'Change Log table list includes Member/Customer master, Loan, Bank Account, User, Permission tables'],
      ['c17', 'Field-level logging enabled for sensitive fields (limit, rate, status, address)'],
      ['c18', 'Sample Change Log report generated and reviewed for completeness'],
      ['c19', 'Change Log retention ≥ 24 months and not purgeable by users'],
      ['c20', 'Posting Setup (general) reviewed for completeness'],
      ['c21', 'Customer Posting Group setup reviewed'],
      ['c22', 'Vendor Posting Group setup reviewed'],
      ['c23', 'Bank Posting Group setup reviewed'],
      ['c24', 'No. Series setup reviewed; gaps allowed flag inspected; manual numbering disabled where not justified'],
      ['c25', 'Direct database access (SQL) restricted; no app-level bypass'],
      ['c26', 'Application service account uses least privilege at DB level'],
      ['c27', 'Findings drafted with citations (ISO A.5.3/A.8.2/A.8.15, NIST AC-5/AU-2, COBIT DSS06)']
    ),
    validation: 'Permission set, SoD, Change Log Setup all reviewed with screenshots/exports.',
    completionCriteria: 'ERP configuration & access working paper completed and signed.',
    estimatedHours: 40 },

  { order: 10, code: 'STEP-10', title: 'ERP data integrity testing (loans, interest, recs)', module: '05',
    description: 'Substantive data testing on the ERP: loan portfolio integrity, interest accrual recalculation, posting accuracy, bank reconciliations, GL ties, duplicate/orphan records, journal anomalies. Maps to E5, ISO A.8.32, NIST AU-6/SI-7, COBIT DSS06.',
    ownerRole: 'Auditor', prerequisites: 'STEP-09',
    evidenceRefs: 'ER-I-06,ER-I-07,ER-I-08,ER-I-09',
    checklist: cl(
      ['c1', 'Loan portfolio extract obtained (pseudonymised) for audit period'],
      ['c2', 'Loan extract reconciled to ERP loan ledger control account'],
      ['c3', 'Loan classification (PAR buckets) reconciled to SASRA reporting'],
      ['c4', 'Interest accrual configuration documented per product'],
      ['c5', 'Interest recalculated independently for sample loans (n=25); variance ≤ KES 50 tolerated'],
      ['c6', 'Penalty / fee calculation tested for sample (n=10)'],
      ['c7', 'Disbursement vouchers tied to approved loan applications (n=10)'],
      ['c8', 'Member balances tested: deposits + savings reconciled to GL control account'],
      ['c9', 'Bank reconciliations sampled (3 months); each shows preparer, reviewer, dated, no aged unreconciled items >30d'],
      ['c10', 'Stale uncleared cheques / EFTs identified'],
      ['c11', 'Trial balance ties to general ledger; no out-of-balance JEs'],
      ['c12', 'Period-close evidence obtained (closing checklist signed)'],
      ['c13', 'Journal entries — anomaly testing: weekend/holiday postings flagged'],
      ['c14', 'Journal entries — round-amount JEs above threshold flagged'],
      ['c15', 'Journal entries — entries by SUPER/admin user flagged'],
      ['c16', 'Journal entries — manual JEs with no supporting reference flagged'],
      ['c17', 'Duplicate member records identified (same ID/PIN with different member numbers)'],
      ['c18', 'Orphan records identified (loan with no member; payment with no loan)'],
      ['c19', 'Reversed entries inspected; reversal authority validated'],
      ['c20', 'Exception register compiled; severity assigned'],
      ['c21', 'Findings drafted with citations to ISO A.8.32, NIST AU-6/SI-7, COBIT DSS06']
    ),
    validation: 'Substantive recomputation evidence captured; exceptions logged with monetary impact.',
    completionCriteria: 'Data-integrity working paper signed; findings registered.',
    estimatedHours: 24 },

  { order: 11, code: 'STEP-11', title: 'Database / SQL Server review', module: '05',
    description: 'Review SQL Server (or equivalent) hosting the ERP/Core Banking: logins & roles, encryption at rest, encryption in transit, backup chain, audit logging, patch level. Maps to ISO A.8.24, NIST SC-12/SC-13/SC-28.',
    ownerRole: 'Auditor', prerequisites: 'STEP-09',
    evidenceRefs: 'ER-D-04',
    checklist: cl(
      ['c1', 'SQL Server version & patch level documented; supported lifecycle confirmed'],
      ['c2', 'sa account renamed / disabled; if enabled, justified and password vaulted'],
      ['c3', 'Mixed-mode auth justified (or Windows-only)'],
      ['c4', 'sysadmin role members enumerated; each named & justified'],
      ['c5', 'Application service account uses least privilege (db_datareader/writer + named procs)'],
      ['c6', 'Direct user logins to ERP database restricted; analyst access via read-only replica'],
      ['c7', 'TDE / encryption at rest enabled for member-data DBs'],
      ['c8', 'Backup encryption enabled'],
      ['c9', 'Connections enforce TLS 1.2+'],
      ['c10', 'SQL Audit / extended events enabled for sensitive tables (Member, Loan, User)'],
      ['c11', 'Audit log retention ≥ 12 months'],
      ['c12', 'Backup chain reviewed (full + diff + log) — no broken chains in last 30 days'],
      ['c13', 'Backup restore tested in last 6 months (cross-ref STEP-12)'],
      ['c14', 'Stored procedures reviewed for dynamic SQL / injection risk (sample)'],
      ['c15', 'Linked servers / external connections inventoried & justified'],
      ['c16', 'Findings drafted (ISO A.8.24, NIST SC-12/13/28)']
    ),
    validation: 'Configuration screenshots captured; logins exported; encryption verified.',
    completionCriteria: 'Database review working paper signed.',
    estimatedHours: 16 },

  // ========== MODULE 06: DR / BACKUP / RESILIENCE ==========
  { order: 12, code: 'STEP-12', title: 'DR / BCP / Backup resilience review', module: '06',
    description: 'Review BIA, RTO/RPO catalogue, BCP, DR plan, backup policy & jobs, restore testing, off-site/immutable copies, failover testing. Maps to B1-B4, ISO 22301 8.2/8.4/8.5, ISO 27001 A.5.29/A.5.30/A.8.13, NIST CP-2/CP-4/CP-7/CP-9.',
    ownerRole: 'Auditor', prerequisites: 'STEP-03',
    evidenceRefs: 'ER-G-01,ER-G-02,ER-G-03,ER-G-04,ER-G-05,ER-B-06,ER-B-07',
    checklist: cl(
      ['c1', 'Backup & Recovery Policy obtained, current, approved'],
      ['c2', 'Business Continuity & DR Plan obtained, current (≤12 months)'],
      ['c3', 'BIA document obtained; covers all critical processes (membership, lending, payments, payroll)'],
      ['c4', 'BIA assigns RTO and RPO per process'],
      ['c5', 'BIA references upstream/downstream dependencies'],
      ['c6', 'RTO/RPO catalogue reconciled to backup schedule (does backup frequency support stated RPO?)'],
      ['c7', 'Backup schedule documented per system (full/diff/log; daily/weekly/monthly; retention)'],
      ['c8', 'Backups cover ERP, SQL, AD, M365, file shares, M-Banking, USSD config'],
      ['c9', '90 days backup job reports reviewed; success rate ≥ 95%'],
      ['c10', 'Backup failures triaged with root cause and rerun evidence'],
      ['c11', 'Off-site backup copy verified (location, transport encryption, custody)'],
      ['c12', 'Immutable / air-gapped copy present (ransomware resilience)'],
      ['c13', 'Backup encryption at rest & in transit verified'],
      ['c14', 'Backup restore tested in last 6 months — sample restore observed'],
      ['c15', 'Restore test report signed by ICT Manager'],
      ['c16', 'DR plan includes failover runbook for ERP, SQL, AD, M-Banking'],
      ['c17', 'DR plan defines roles & call tree'],
      ['c18', 'DR test (full or tabletop) executed in last 12 months; report obtained'],
      ['c19', 'DR test gaps tracked to closure'],
      ['c20', 'Member-facing communication plan exists for outages'],
      ['c21', 'Critical vendor BCP/DR posture reviewed (cross-ref STEP-13 vendor DPAs)'],
      ['c22', 'Insurance — business interruption cover noted'],
      ['c23', 'Findings drafted (ISO 22301 8.4/8.5, ISO 27001 A.8.13, NIST CP-2/4/9)']
    ),
    validation: 'BIA, RTO/RPO, backup, restore test, DR test all evidenced; gaps logged.',
    completionCriteria: 'Resilience working paper signed; findings registered.',
    estimatedHours: 24 },

  // ========== MODULE 02: LEGAL & REGULATORY (DPA) ==========
  { order: 13, code: 'STEP-13', title: 'DPA 2019 & ODPC compliance review', module: '02',
    description: 'Test compliance with the Kenya Data Protection Act 2019 and ODPC Regulations 2021: registration, DPO, lawful basis, privacy notice, ROPA, data-subject rights, DPIA, cross-border transfers, breach register, processor DPAs, retention, security under s.41/44. Maps to P1-P10.',
    ownerRole: 'Auditor', prerequisites: 'STEP-03',
    evidenceRefs: 'ER-C-01,ER-C-02,ER-C-03,ER-C-04,ER-C-06,ER-C-07,ER-C-08,ER-C-09,ER-C-10,ER-B-08,ER-B-09',
    checklist: cl(
      // Registration & DPO
      ['c1', 'ODPC controller registration certificate obtained; valid; covers correct legal entity'],
      ['c2', 'Registration scope (categories of data, processing) accurate vs ROPA'],
      ['c3', 'Registration renewal date tracked'],
      ['c4', 'DPO appointment letter obtained; DPO independence & reporting line acceptable'],
      ['c5', 'DPO contact details published in privacy notice & on ODPC register'],
      ['c6', 'DPO qualifications/experience evidenced'],
      // Privacy notice / lawful basis
      ['c7', 'Member-facing privacy notice obtained, current, plain-language'],
      ['c8', 'Privacy notice covers all DPA s.29 disclosures (purposes, lawful basis, retention, rights, transfers, contacts)'],
      ['c9', 'Lawful basis documented per processing activity'],
      ['c10', 'Consent capture mechanism reviewed (where consent is the basis)'],
      ['c11', 'Consent withdrawal mechanism functional'],
      ['c12', 'Sensitive personal data processing (health, financial behaviour) has explicit basis under s.30/s.32'],
      // ROPA
      ['c13', 'ROPA obtained; covers all business areas'],
      ['c14', 'ROPA records include controller/joint-controller, purposes, categories of data, recipients, transfers, retention, security measures'],
      ['c15', 'ROPA reviewed/updated in last 12 months'],
      // DSR
      ['c16', 'DSR procedure documented (intake, identification, fulfilment, escalation, log)'],
      ['c17', 'DSR register reviewed for audit period'],
      ['c18', 'Sample DSRs (n=5) tested: identification, response within statutory time, evidence of fulfilment'],
      // DPIA
      ['c19', 'DPIA methodology documented'],
      ['c20', 'DPIAs completed for high-risk processing (M-Banking, biometric KYC, profiling)'],
      ['c21', 'DPIA findings tracked to remediation'],
      // Transfers
      ['c22', 'Cross-border transfers inventoried (cloud providers, processors, intra-group)'],
      ['c23', 'Each transfer has lawful basis under s.48-50 (adequacy / safeguards / consent)'],
      ['c24', 'Transfer impact assessments performed where required'],
      // Breach
      ['c25', 'Breach register obtained from DPA effective date'],
      ['c26', 'Breach assessment template covers risk to data subject rights'],
      ['c27', 'ODPC notification within 72h evidenced for any qualifying breach'],
      ['c28', 'Data subject notification evidenced where required'],
      // Processor DPAs
      ['c29', 'Vendor register cross-checked; all processors of personal data have signed DPA'],
      ['c30', 'DPA clauses cover s.42 obligations (instructions, confidentiality, security, sub-processors, return/deletion, audit)'],
      ['c31', 'Sub-processor list maintained where applicable'],
      // Retention
      ['c32', 'Data retention & disposal schedule obtained; covers all personal data categories'],
      ['c33', 'Retention applied in practice (sample test: closed accounts purged per schedule)'],
      ['c34', 'Disposal evidence (certificates of destruction) for media disposed in audit period'],
      // Security under s.41
      ['c35', 'Cross-reference to STEP-05 (ITGC), STEP-11 (DB), STEP-12 (DR) for technical security under s.41'],
      ['c36', 'Audit trail / integrity evidence under s.44 (cross-ref STEP-09 Change Log, STEP-11 SQL Audit)'],
      ['c37', 'Findings drafted with DPA section citations + ISO 27701 + NIST']
    ),
    validation: 'All ten DPA pillars (P1-P10) evidenced or recorded as gap.',
    completionCriteria: 'DPA gap analysis working paper signed; findings registered with section citations.',
    estimatedHours: 32 },

  // ========== MODULE 08: REPORTING & REMEDIATION ==========
  { order: 14, code: 'STEP-14', title: 'Generate findings (CCCCRROD)', module: '08',
    description: 'Convert observations from STEP-04 through STEP-13 into formal findings using the CCCCRROD format: Condition, Criteria, Cause, Consequence, Recommendation, Risk, Owner, Due-date.',
    ownerRole: 'Manager', prerequisites: 'STEP-04,STEP-05,STEP-06,STEP-07,STEP-08,STEP-09,STEP-10,STEP-11,STEP-12,STEP-13',
    checklist: cl(
      ['c1', 'Each observation evaluated against materiality threshold'],
      ['c2', 'Each finding has unique ref (F-{MOD}-{NNN})'],
      ['c3', 'Condition: factual statement of what was observed'],
      ['c4', 'Criteria: authority cited (DPA section, ISO control, NIST control, COBIT process)'],
      ['c5', 'Cause: root cause statement (not just symptom)'],
      ['c6', 'Consequence: business/legal/regulatory impact stated'],
      ['c7', 'Recommendation: SMART, actionable, specific'],
      ['c8', 'Risk scored on 5x5 (likelihood × impact)'],
      ['c9', 'Sensitive-data overlay flagged where personal data is implicated'],
      ['c10', 'Owner assigned (named role at minimum)'],
      ['c11', 'Target remediation date assigned (within SLA: Critical 30d / High 60d / Med 90d / Low 180d)'],
      ['c12', 'Evidence references attached to finding'],
      ['c13', 'Retest method documented per finding'],
      ['c14', 'Findings peer-reviewed by Reviewer'],
      ['c15', 'Management comments solicited and recorded']
    ),
    validation: 'No finding missing any CCCCRROD element; all severities calculated; all owners assigned.',
    completionCriteria: 'All findings recorded; peer-reviewed; management comments captured.',
    estimatedHours: 24 },

  { order: 15, code: 'STEP-15', title: 'Build risk register', module: '08',
    description: 'Aggregate findings into the engagement risk register with inherent and residual scoring, treatment selection, and ownership.',
    ownerRole: 'Manager', prerequisites: 'STEP-14',
    checklist: cl(
      ['c1', 'Risks grouped by category (Governance, Identity, Change, Operations, Privacy, Resilience, ERP, Network, App, Vendor, Physical, Awareness, AML)'],
      ['c2', 'Inherent likelihood and impact scored (1-5)'],
      ['c3', 'Existing controls listed per risk'],
      ['c4', 'Residual likelihood and impact scored (1-5)'],
      ['c5', 'Treatment selected (Mitigate / Transfer / Avoid / Accept)'],
      ['c6', 'Risk owner role assigned'],
      ['c7', 'Linked findings cross-referenced'],
      ['c8', 'Heat-map generated and reviewed'],
      ['c9', 'Top-10 risks summarised for executive report']
    ),
    validation: 'Every High/Critical finding has a corresponding risk register entry.',
    completionCriteria: 'Risk register complete; heat-map produced.',
    estimatedHours: 12 },

  { order: 16, code: 'STEP-16', title: 'Remediation roadmap', module: '08',
    description: 'For every Open finding define one or more remediation actions with owner, target date, and (where applicable) compensating controls.',
    ownerRole: 'Manager', prerequisites: 'STEP-14',
    checklist: cl(
      ['c1', 'Each Open/Confirmed finding has ≥ 1 remediation action'],
      ['c2', 'Action statement is specific and measurable'],
      ['c3', 'Action owner is named role'],
      ['c4', 'Target date within severity SLA'],
      ['c5', 'Dependencies between actions documented'],
      ['c6', 'Quick-wins (≤ 30 days) flagged'],
      ['c7', 'Compensating controls documented where root remediation is delayed'],
      ['c8', 'Residual risk after remediation re-scored'],
      ['c9', 'Roadmap reviewed with management']
    ),
    validation: 'No Open finding without an action; all dates within SLA or exception logged.',
    completionCriteria: 'Remediation roadmap delivered; management acknowledgement obtained.',
    estimatedHours: 12 },

  // ========== MODULE 09: RETEST & CLOSURE ==========
  { order: 17, code: 'STEP-17', title: 'Retest of remediated findings', module: '09',
    description: 'Independently retest each finding flagged as remediated, using the documented retest method. Confirm closure or reopen.',
    ownerRole: 'Auditor', prerequisites: 'STEP-16',
    checklist: cl(
      ['c1', 'Retest queue assembled from remediation tracker'],
      ['c2', 'Retest method per finding executed exactly as documented'],
      ['c3', 'Retest evidence captured (screenshots, exports, configs)'],
      ['c4', 'Result recorded as Pass / Partial / Fail'],
      ['c5', 'On Pass: finding closure date + retest evidence linked; finding status moves to Closed'],
      ['c6', 'On Partial: residual sub-finding raised; closure deferred'],
      ['c7', 'On Fail: finding remains Open; remediation re-planned'],
      ['c8', 'Retest summary appended to engagement']
    ),
    validation: 'Every finding marked Remediated has a retest record with evidence.',
    completionCriteria: 'Retest results captured for all eligible findings.',
    estimatedHours: 24 },

  { order: 18, code: 'STEP-18', title: 'Generate reports (Exec / Tech / Risk / Compliance / Remediation)', module: '08',
    description: 'Produce the report suite required by the engagement: Executive Summary, Technical Report, Risk Register, Compliance Report (DPA + SASRA), Remediation Tracker, and Retest Summary. Peer-reviewed.',
    ownerRole: 'Manager', prerequisites: 'STEP-15,STEP-16,STEP-17',
    checklist: cl(
      ['c1', 'Executive Summary drafted (≤ 4 pages, plain-English, top risks, posture)'],
      ['c2', 'Technical Report drafted (full findings with CCCCRROD)'],
      ['c3', 'Risk Register exported (XLSX + PDF)'],
      ['c4', 'Compliance Report drafted: DPA section-by-section status'],
      ['c5', 'Compliance Report: SASRA mapping section'],
      ['c6', 'Compliance Report: ISO 27001/NIST CSF/COBIT mapping'],
      ['c7', 'Remediation Tracker exported (CSV)'],
      ['c8', 'Retest Summary exported'],
      ['c9', 'Reports peer-reviewed by Reviewer (independent of Lead Auditor)'],
      ['c10', 'Reports formatted to firm template; pagination & TOC correct'],
      ['c11', 'PII redacted from sample exhibits'],
      ['c12', 'Draft reports walked through with management; comments captured']
    ),
    validation: 'All required reports exist; peer-review sign-off recorded; management walkthrough logged.',
    completionCriteria: 'Full report suite produced and peer-reviewed.',
    estimatedHours: 24 },

  { order: 19, code: 'STEP-19', title: 'Partner sign-off & quality review', module: '08',
    description: 'Engagement Partner performs final quality review and approves all reports for issuance.',
    ownerRole: 'Partner', prerequisites: 'STEP-18',
    checklist: cl(
      ['c1', 'Partner reviewed Executive Summary'],
      ['c2', 'Partner reviewed Technical Report'],
      ['c3', 'Partner reviewed Compliance Report'],
      ['c4', 'Partner reviewed Risk Register & Remediation Tracker'],
      ['c5', 'Module sign-offs (01-09) all complete'],
      ['c6', 'Independence & EQR re-confirmed'],
      ['c7', 'Final reports approved for issuance'],
      ['c8', 'Issuance letter to client signed']
    ),
    validation: 'Partner approval logged; issuance letter on file.',
    completionCriteria: 'Partner sign-off recorded; reports issued to client.',
    estimatedHours: 4 },

  { order: 20, code: 'STEP-20', title: 'Archive engagement', module: '09',
    description: 'Lock evidence, freeze working papers, set retention metadata, and mark the engagement Archived.',
    ownerRole: 'Manager', prerequisites: 'STEP-19',
    checklist: cl(
      ['c1', 'Evidence custody finalised (chain-of-custody events closed)'],
      ['c2', 'Working papers frozen (read-only)'],
      ['c3', 'Retention period set per firm policy & DPA s.39'],
      ['c4', 'Disposal date scheduled'],
      ['c5', 'Final export bundle generated (PDF + XLSX + CSV + JSON + DOCX + HTML + XML)'],
      ['c6', 'Engagement status set to Archived'],
      ['c7', 'Client copy delivered via secure channel'],
      ['c8', 'Lessons-learned captured for firm methodology']
    ),
    validation: 'Engagement.archivedAt populated; status=Archived; export bundle on file.',
    completionCriteria: 'Engagement archived with retention metadata and export bundle delivered.',
    estimatedHours: 4 },
];

const subset = (codes) => FULL_STEPS.filter((s) => codes.includes(s.code)).map((s, i) => ({ ...s, order: i + 1 }));

const templates = [
  { code: 'TPL-FULL-1.0', name: 'Full Cybersecurity & Systems Audit Workflow', auditTypeCode: 'FULL', steps: FULL_STEPS },
  { code: 'TPL-GOV-1.0', name: 'Governance & Compliance Workflow', auditTypeCode: 'GOV', steps: FULL_STEPS },
  { code: 'TPL-ITGC-1.0', name: 'IT General Controls Workflow', auditTypeCode: 'ITGC', steps: FULL_STEPS },
  { code: 'TPL-VAPT-1.0', name: 'Vulnerability & Penetration Test Workflow', auditTypeCode: 'VAPT', steps: FULL_STEPS },
  { code: 'TPL-ERP-1.0', name: 'ERP / Core Banking Workflow', auditTypeCode: 'ERP', steps: FULL_STEPS },
  { code: 'TPL-DR-1.0', name: 'DR / BCP Workflow', auditTypeCode: 'DR', steps: FULL_STEPS },
  { code: 'TPL-DPA-1.0', name: 'Kenya DPA Compliance Workflow', auditTypeCode: 'DPA', steps: FULL_STEPS },
];

async function main() {
  // === Bootstrap admin (the ONLY user the seed creates) ===
  // Behaviour:
  //   - Runs only if BOOTSTRAP_ADMIN_EMAIL is set AND the User table is empty.
  //   - If BOOTSTRAP_ADMIN_PASSWORD is empty, a strong random password is generated,
  //     emailed to BOOTSTRAP_ADMIN_EMAIL via SMTP, and also written to
  //     admin-credentials.txt (gitignored) so first-deploy recovery is possible.
  //   - All other users must be invited from the Admin UI; self-signup is closed.
  const bootstrapEmail = (process.env.BOOTSTRAP_ADMIN_EMAIL || '').trim().toLowerCase();
  const bootstrapName = process.env.BOOTSTRAP_ADMIN_NAME || 'Platform Administrator';
  const appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';
  if (bootstrapEmail) {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      let bootstrapPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
      const generated = !bootstrapPassword;
      if (generated) bootstrapPassword = generateStrongPassword();
      await prisma.user.create({
        data: {
          email: bootstrapEmail,
          name: bootstrapName,
          role: 'Admin',
          passwordHash: hashPw(bootstrapPassword),
          active: true,
          emailVerified: true,
        },
      });
      console.log(`[seed] Bootstrap admin created: ${bootstrapEmail}`);

      // Always write a local record so the operator can recover if email fails.
      try {
        const credsPath = path.resolve(process.cwd(), 'admin-credentials.txt');
        const stamp = new Date().toISOString();
        const body = [
          'SAOS Platform Administrator credentials',
          '========================================',
          `Created:  ${stamp}`,
          `Email:    ${bootstrapEmail}`,
          `Password: ${bootstrapPassword}`,
          `Login:    ${appBaseUrl.replace(/\/+$/, '')}/login`,
          '',
          'IMPORTANT: This file is gitignored. Delete it after you have logged in',
          'and changed the password from the admin user settings.',
          '',
        ].join('\n');
        fs.writeFileSync(credsPath, body, { mode: 0o600 });
        console.log(`[seed] Wrote ${credsPath} (gitignored).`);
      } catch (e) {
        console.warn('[seed] Could not write admin-credentials.txt:', e?.message || e);
      }

      if (generated) {
        try {
          const sent = await sendAdminCredentialsEmail({
            to: bootstrapEmail, name: bootstrapName, password: bootstrapPassword, appBaseUrl,
          });
          if (sent) console.log(`[seed] Admin credentials email sent to ${bootstrapEmail}.`);
        } catch (e) {
          console.error('[seed] Failed to send admin credentials email:', e?.message || e);
          console.error('[seed] Use the password in admin-credentials.txt to log in.');
        }
      } else {
        console.log('[seed] BOOTSTRAP_ADMIN_PASSWORD was set in env; no email sent.');
      }
    } else {
      console.log(`[seed] User table is not empty (${userCount} users); skipping bootstrap admin.`);
    }
  }


  for (const a of authorities) {
    await prisma.authorityRef.upsert({ where: { authId: a[0] }, create: { authId: a[0], title: a[1], citation: a[2], category: a[3] }, update: {} });
  }
  for (const r of evidenceRequests) {
    await prisma.evidenceRequest.upsert({ where: { ref: r[0] }, create: { ref: r[0], area: r[1], tag: r[2], description: r[3], owner: r[4] }, update: {} });
  }
  for (const c of crosswalk) {
    await prisma.crosswalkEntry.upsert({
      where: { id: c.id },
      create: { id: c.id, domainId: c.id, domain: c.domain, category: c.cat, dpa: c.dpa, sasra: c.sasra, iso27001: c.iso27001, iso27701: c.iso27701, iso22301: c.iso22301, csf: c.csf, nist80053: c.nist80053, cobit: c.cobit, cis: c.cis, owasp: c.owasp, cmca: c.cmca, pocamla: c.pocamla },
      update: {},
    });
  }

  const typeMap = {};
  for (const [code, name, description, days] of auditTypes) {
    const t = await prisma.auditType.upsert({ where: { code }, create: { code, name, description, defaultDurationDays: days }, update: { name, description, defaultDurationDays: days } });
    typeMap[code] = t.id;
  }

  for (const tpl of templates) {
    const wt = await prisma.workflowTemplate.upsert({
      where: { code: tpl.code },
      create: { code: tpl.code, name: tpl.name, version: '1.0', auditTypeId: typeMap[tpl.auditTypeCode] },
      update: { name: tpl.name },
    });
    for (const s of tpl.steps) {
      await prisma.workflowStep.upsert({
        where: { templateId_code: { templateId: wt.id, code: s.code } },
        create: {
          templateId: wt.id, order: s.order, code: s.code, title: s.title, module: s.module, description: s.description,
          ownerRole: s.ownerRole, prerequisites: s.prerequisites ?? null, evidenceRefs: s.evidenceRefs ?? null,
          checklist: JSON.stringify(s.checklist), completionCriteria: s.completionCriteria, estimatedHours: s.estimatedHours ?? 8,
        },
        update: {
          order: s.order, title: s.title, module: s.module, description: s.description, ownerRole: s.ownerRole,
          prerequisites: s.prerequisites ?? null, evidenceRefs: s.evidenceRefs ?? null,
          checklist: JSON.stringify(s.checklist), completionCriteria: s.completionCriteria, estimatedHours: s.estimatedHours ?? 8,
        },
      });
    }
  }

  // Backfill: any existing engagement that is missing EngagementStep rows for steps that now exist on its template,
  // and resync each EngagementStep.order to the canonical WorkflowStep.order.
  const allEngagements = await prisma.engagement.findMany({ where: { templateId: { not: null } }, include: { steps: true } });
  for (const e of allEngagements) {
    const tplSteps = await prisma.workflowStep.findMany({ where: { templateId: e.templateId }, orderBy: { order: 'asc' } });
    const haveStepIds = new Set(e.steps.map((s) => s.stepId));
    for (const ws of tplSteps) {
      if (!haveStepIds.has(ws.id)) {
        await prisma.engagementStep.create({
          data: { engagementId: e.id, stepId: ws.id, order: ws.order, status: 'Pending' },
        });
      } else {
        await prisma.engagementStep.updateMany({
          where: { engagementId: e.id, stepId: ws.id },
          data: { order: ws.order },
        });
      }
    }
  }

  console.log('Seed complete: reference data (authorities, evidence requests, crosswalk, audit types, workflow templates) loaded. No demo client/engagement/finding data was created.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
