import fs from 'node:fs/promises';
import path from 'node:path';

const ARTIFACTS_ROOT = path.join(process.cwd(), 'NAFASI-SACCO-Audit-OS');

// Sanitize NAFASI/SACCO branding when surfaced in the UI.
export function sanitizeBranding(md: string): string {
  return md
    .replace(/NAFASI SACCO Society Ltd\.?/gi, 'the SACCO')
    .replace(/NAFASI SACCO/gi, 'the SACCO')
    .replace(/NAFASI[- ]SACCO[- ]Audit[- ]OS/gi, 'Sacco Audit OS')
    .replace(/N-?SAOS/gi, 'SAOS')
    .replace(/NAFASI/gi, 'the SACCO');
}

export interface ArtifactEntry {
  slug: string;        // url-safe id
  relPath: string;     // path under ARTIFACTS_ROOT
  title: string;
  category: 'Module' | 'Template' | 'Appendix' | 'Index';
}

const ROOT_FILES: ArtifactEntry[] = [
  { slug: 'readme', relPath: 'README.md', title: 'Master Index (README)', category: 'Index' },
  { slug: '00-research', relPath: '00-Research-Summary.md', title: '00 — Research Summary', category: 'Module' },
  { slug: '01-engagement', relPath: '01-Engagement-Setup.md', title: '01 — Engagement Setup', category: 'Module' },
  { slug: '02-legal', relPath: '02-Legal-Regulatory-Mapping.md', title: '02 — Legal & Regulatory Mapping', category: 'Module' },
  { slug: '03-itgc', relPath: '03-Governance-ITGC.md', title: '03 — Governance & ITGC', category: 'Module' },
  { slug: '04-technical', relPath: '04-Technical-Testing.md', title: '04 — Technical Testing', category: 'Module' },
  { slug: '05-erp', relPath: '05-ERP-NAV-Data-Integrity.md', title: '05 — ERP / NAV Data Integrity', category: 'Module' },
  { slug: '06-dr', relPath: '06-DR-Backup-Resilience.md', title: '06 — DR / Backup / Resilience', category: 'Module' },
  { slug: '07-evidence', relPath: '07-Evidence-Working-Papers.md', title: '07 — Evidence & Working Papers', category: 'Module' },
  { slug: '08-reporting', relPath: '08-Reporting-Remediation.md', title: '08 — Reporting & Remediation', category: 'Module' },
  { slug: '09-retest', relPath: '09-Retest-Closure.md', title: '09 — Retest & Closure', category: 'Module' },
  { slug: 'appendix-crosswalk', relPath: 'Appendices/Framework-Crosswalk.md', title: 'Appendix — Framework Crosswalk', category: 'Appendix' },
];

const TEMPLATE_FILES = [
  ['tpl-readme', 'Templates/README.md', 'Templates Index'],
  ['tpl-engagement-letter', 'Templates/Engagement-Letter.md', 'Engagement Letter'],
  ['tpl-roe', 'Templates/Rules-of-Engagement.md', 'Rules of Engagement'],
  ['tpl-scope', 'Templates/Scope-Confirmation.md', 'Scope Confirmation'],
  ['tpl-evidence-list', 'Templates/Evidence-Request-List.md', 'Evidence Request List'],
  ['tpl-evidence-tracker', 'Templates/Evidence-Request-Tracker.md', 'Evidence Request Tracker'],
  ['tpl-kickoff', 'Templates/Kickoff-Agenda.md', 'Kickoff Agenda'],
  ['tpl-dpo', 'Templates/DPO-Interview-Guide.md', 'DPO Interview Guide'],
  ['tpl-coc', 'Templates/Chain-of-Custody.md', 'Chain of Custody'],
  ['tpl-finding', 'Templates/Finding-Template.md', 'Finding Template (CCCCRROD)'],
  ['tpl-risk', 'Templates/Risk-Register.md', 'Risk Register'],
  ['tpl-remediation', 'Templates/Remediation-Tracker.md', 'Remediation Tracker'],
  ['tpl-exec', 'Templates/Executive-Summary-Skeleton.md', 'Executive Summary Skeleton'],
  ['tpl-mgmt', 'Templates/Management-Response-Template.md', 'Management Response'],
  ['tpl-signoff', 'Templates/Module-Signoff-Register.md', 'Module Sign-off Register'],
].map(([slug, relPath, title]) => ({ slug, relPath, title, category: 'Template' as const }));

export const ALL_ARTIFACTS: ArtifactEntry[] = [...ROOT_FILES, ...TEMPLATE_FILES];

export async function loadArtifact(slug: string): Promise<{ entry: ArtifactEntry; content: string } | null> {
  const entry = ALL_ARTIFACTS.find((a) => a.slug === slug);
  if (!entry) return null;
  const full = path.join(ARTIFACTS_ROOT, entry.relPath);
  try {
    const raw = await fs.readFile(full, 'utf8');
    return { entry, content: sanitizeBranding(raw) };
  } catch {
    return null;
  }
}
