import { prisma } from './prisma';
import { severity } from './severity';

export type ReportType = 'Executive' | 'Technical' | 'Risk' | 'Compliance' | 'Remediation' | 'EvidenceIndex' | 'Board' | 'Regulatory';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function renderHtmlReport(engagementId: string, type: ReportType): Promise<string> {
  const eng = await prisma.engagement.findUnique({
    where: { id: engagementId },
    include: {
      client: true, template: { include: { auditType: true } },
      findings: { orderBy: { ref: 'asc' } },
      evidence: { orderBy: { evId: 'asc' } },
      remediations: { include: { finding: true } },
      risks: { orderBy: { ref: 'asc' } },
      retests: { orderBy: { performedAt: 'desc' }, include: { finding: true } },
      signoffs: { orderBy: { module: 'asc' } },
      steps: { include: { step: true }, orderBy: { order: 'asc' } },
    },
  });
  if (!eng) return '<h1>Not found</h1>';

  const sevCounts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
  for (const f of eng.findings) sevCounts[severity(f.likelihood, f.impact, f.sensitiveOverlay).sev]++;

  let body = '';
  if (type === 'Executive') body = execBody(eng, sevCounts);
  else if (type === 'Technical') body = techBody(eng);
  else if (type === 'Risk') body = riskBody(eng);
  else if (type === 'Compliance') body = complianceBody(eng);
  else if (type === 'Remediation') body = remediationBody(eng);
  else if (type === 'EvidenceIndex') body = evidenceBody(eng);
  else if (type === 'Board') body = boardBody(eng, sevCounts);
  else if (type === 'Regulatory') body = regulatoryBody(eng);

  return wrap(`${type} Report — ${eng.code}`, eng, body);
}

function wrap(title: string, eng: any, body: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
body{font-family:Inter,Segoe UI,Arial,sans-serif;color:#0f172a;max-width:1000px;margin:24px auto;padding:0 24px}
h1{border-bottom:3px solid #0e2240;padding-bottom:6px;margin-bottom:6px}
h2{margin-top:32px;border-bottom:1px solid #cbd5e1;padding-bottom:4px;color:#0e2240}
h3{margin-top:18px;color:#1e3a8a}
table{border-collapse:collapse;width:100%;margin-top:8px;font-size:13px}
th,td{border:1px solid #e2e8f0;padding:6px 8px;text-align:left;vertical-align:top}
th{background:#f1f5f9}
.meta{color:#475569;font-size:12px}
.pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600}
.crit{background:#9f1239;color:#fff}.high{background:#dc2626;color:#fff}.med{background:#d97706;color:#fff}.low{background:#16a34a;color:#fff}.info{background:#cbd5e1;color:#0f172a}
.footer{margin-top:48px;padding-top:12px;border-top:1px solid #cbd5e1;color:#64748b;font-size:11px}
</style></head><body>
<div class="meta">SAOS · Sacco Audit OS · Engagement Report</div>
<h1>${esc(title)}</h1>
<div class="meta">
Client: <b>${esc(eng.client?.name ?? eng.clientName)}</b> (${esc(eng.client?.code ?? '')}) ·
Period: ${new Date(eng.periodStart).toLocaleDateString()} → ${new Date(eng.periodEnd).toLocaleDateString()} ·
Partner: ${esc(eng.partner ?? '—')} · Manager: ${esc(eng.manager ?? '—')} ·
Audit type: ${esc(eng.template?.auditType?.name ?? '—')}
</div>
${body}
<div class="footer">Generated ${new Date().toISOString()} · Sacco Audit OS (SAOS) · Confidential — for the use of the named client and engagement team only.</div>
</body></html>`;
}

function sevPill(sev: string) {
  const cls = sev === 'Critical' ? 'crit' : sev === 'High' ? 'high' : sev === 'Medium' ? 'med' : sev === 'Low' ? 'low' : 'info';
  return `<span class="pill ${cls}">${sev}</span>`;
}

function execBody(eng: any, sev: Record<string, number>) {
  return `
<h2>1. Executive summary</h2>
<p>${esc(eng.objectives ?? 'This engagement provides independent assurance over information security, IT general controls, ERP integrity, business continuity and Kenya Data Protection Act compliance.')}</p>
<h3>Scope</h3>
<p>${esc(eng.scope ?? '—')}</p>
<h3>Findings overview</h3>
<table><tr><th>Critical</th><th>High</th><th>Medium</th><th>Low</th><th>Info</th></tr>
<tr><td>${sev.Critical}</td><td>${sev.High}</td><td>${sev.Medium}</td><td>${sev.Low}</td><td>${sev.Info}</td></tr></table>
<h3>Top findings</h3>
<table><tr><th>Ref</th><th>Title</th><th>Severity</th><th>Owner</th><th>Target date</th></tr>
${eng.findings.slice(0, 10).map((f: any) => {
  const s = severity(f.likelihood, f.impact, f.sensitiveOverlay);
  return `<tr><td>${esc(f.ref)}</td><td>${esc(f.title)}</td><td>${sevPill(s.sev)}</td><td>${esc(f.owner)}</td><td>${f.targetDate ? new Date(f.targetDate).toLocaleDateString() : '—'}</td></tr>`;
}).join('')}
</table>
<h3>Conclusion</h3>
<p>Based on the procedures performed, the cybersecurity and systems control environment exhibits the issues summarised above. Detailed observations, recommendations and the management response are presented in the Technical Report.</p>`;
}

function techBody(eng: any) {
  return `<h2>Technical findings (CCCCRROD)</h2>
${eng.findings.map((f: any) => {
  const s = severity(f.likelihood, f.impact, f.sensitiveOverlay);
  return `
<h3>${esc(f.ref)} — ${esc(f.title)} ${sevPill(s.sev)}</h3>
<table>
<tr><th style="width:160px">Module</th><td>${esc(f.module)}</td></tr>
<tr><th>Condition</th><td>${esc(f.condition)}</td></tr>
<tr><th>Criteria</th><td>${esc(f.criteria)}</td></tr>
<tr><th>Cause</th><td>${esc(f.cause)}</td></tr>
<tr><th>Consequence</th><td>${esc(f.consequence)}</td></tr>
<tr><th>Recommendation</th><td>${esc(f.recommendation)}</td></tr>
<tr><th>Risk</th><td>L${f.likelihood} × I${f.impact} = ${f.likelihood * f.impact} ${f.sensitiveOverlay ? '(sensitive overlay)' : ''}</td></tr>
<tr><th>Owner / Target</th><td>${esc(f.owner)} · ${f.targetDate ? new Date(f.targetDate).toLocaleDateString() : '—'}</td></tr>
<tr><th>Retest method</th><td>${esc(f.retestMethod ?? '—')}</td></tr>
<tr><th>Mgmt response</th><td>${esc(f.managementResponse ?? '—')}</td></tr>
</table>`;
}).join('')}`;
}

function riskBody(eng: any) {
  return `<h2>Risk register</h2>
<table><tr><th>Ref</th><th>Category</th><th>Title</th><th>Inherent</th><th>Residual</th><th>Treatment</th><th>Owner</th><th>Status</th></tr>
${eng.risks.map((r: any) => `
<tr><td>${esc(r.ref)}</td><td>${esc(r.category)}</td><td>${esc(r.title)}<br><span class="meta">${esc(r.description)}</span></td>
<td>${r.inherentLikelihood}×${r.inherentImpact}=${r.inherentLikelihood * r.inherentImpact}</td>
<td>${r.residualLikelihood}×${r.residualImpact}=${r.residualLikelihood * r.residualImpact}</td>
<td>${esc(r.treatment)}</td><td>${esc(r.ownerRole)}</td><td>${esc(r.status)}</td></tr>`).join('')}
</table>`;
}

function complianceBody(eng: any) {
  return `<h2>Compliance & regulatory mapping</h2>
<p>Findings mapped to applicable authorities (Kenya DPA 2019; SASRA Sacco Societies Act/Regs; CMCA 2018; POCAMLA; ISO 27001/27701/22301; NIST CSF & 800-53; COBIT 2019; CIS Controls v8.1; OWASP).</p>
<table><tr><th>Ref</th><th>Title</th><th>Authorities cited</th><th>Status</th></tr>
${eng.findings.map((f: any) => `<tr><td>${esc(f.ref)}</td><td>${esc(f.title)}</td><td>${esc(f.criteria)}</td><td>${esc(f.status)}</td></tr>`).join('')}
</table>`;
}

function remediationBody(eng: any) {
  return `<h2>Remediation roadmap</h2>
<table><tr><th>Finding</th><th>Action</th><th>Owner</th><th>Target</th><th>Status</th><th>Closure</th></tr>
${eng.remediations.map((r: any) => `<tr><td>${esc(r.finding.ref)}</td><td>${esc(r.action)}</td><td>${esc(r.owner)}</td><td>${r.targetDate ? new Date(r.targetDate).toLocaleDateString() : '—'}</td><td>${esc(r.status)}</td><td>${r.closedAt ? new Date(r.closedAt).toLocaleDateString() : '—'}</td></tr>`).join('')}
</table>`;
}

function evidenceBody(eng: any) {
  return `<h2>Evidence index</h2>
<table><tr><th>EV-ID</th><th>Module</th><th>Title</th><th>Status</th><th>Personal data</th><th>Pseudonymised</th><th>SHA-256</th></tr>
${eng.evidence.map((e: any) => `<tr><td>${esc(e.evId)}</td><td>${esc(e.module)}</td><td>${esc(e.title)}</td><td>${esc(e.status)}</td><td>${e.hasPersonalData ? 'Yes' : 'No'}</td><td>${e.pseudonymised ? 'Yes' : 'No'}</td><td><code>${esc(e.sha256 ?? '—')}</code></td></tr>`).join('')}
</table>`;
}

function boardBody(eng: any, sev: Record<string, number>) {
  return `<h2>Board pack — key messages</h2>
<ul>
<li>${sev.Critical} Critical / ${sev.High} High findings require Board attention.</li>
<li>${eng.risks.filter((r: any) => r.status === 'Open').length} open risks on the register.</li>
<li>${eng.signoffs.filter((s: any) => s.status === 'Closed').length}/${eng.signoffs.length} module sign-offs closed.</li>
</ul>
${execBody(eng, sev)}`;
}

function regulatoryBody(eng: any) {
  return `<h2>Regulatory submission pack</h2>
<p>Includes DPA-relevant findings (s.41 security; s.43 breach; s.42 processor; s.48-50 transfers) and SASRA operational/IT control observations.</p>
${complianceBody(eng)}`;
}
