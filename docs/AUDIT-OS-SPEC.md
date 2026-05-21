# Sacco Audit OS (SAOS) — End-to-End Audit Operating System Specification

**Version:** 1.0
**Status:** Authoritative implementation spec
**Source of truth:** Artifacts 01–09 + crosswalk + evidence request register + authority register seeded in `prisma/seed.mjs`.
**Implementation:** Next.js 14 App Router · Prisma · SQLite (dev) · Tailwind. All routes already exist; this document is the operational spec the seed/UI implements.

---

## Table of contents

1. [Module 01 — Engagement Setup](#module-01)
2. [Module 02 — Legal & Regulatory (DPA / SASRA / CMCA / POCAMLA)](#module-02)
3. [Module 03 — Governance & ITGC](#module-03)
4. [Module 04 — Technical Testing](#module-04)
5. [Module 05 — ERP / NAV Data Integrity](#module-05)
6. [Module 06 — DR / Backup / Resilience](#module-06)
7. [Module 07 — Evidence & Working Papers](#module-07)
8. [Module 08 — Reporting & Remediation](#module-08)
9. [Module 09 — Retest & Closure](#module-09)
10. [End-to-end workflow map](#workflow-map)
11. [Client isolation rules](#isolation)
12. [Evidence naming & storage rules](#evidence-naming)
13. [Finding → Remediation → Retest chain](#chain)
14. [Export structure (PDF / XLSX / XML / CSV / DOCX / JSON / HTML)](#exports)
15. [Database entities & relationships](#db)
16. [UI pages & navigation](#ui)
17. [Checklist progression logic](#progression)
18. [Validation & gatekeeping rules](#gates)
19. [Audit trail model](#trail)

---

<a id="module-01"></a>
## Module 01 — Engagement Setup

### A. Purpose
Create the legal and operational vessel of the audit: the client tenant, the engagement record, the team, the scope, and the evidence request register. Nothing downstream is valid without this.

### B. Inputs required
- Client legal name, registration number, jurisdiction, sector, contacts.
- Audit type (Full / GOV / ITGC / VAPT / ERP / DR / DPA).
- Audit period start & end.
- Partner, Manager, Lead Auditor, QA Reviewer (named users).
- Signed engagement letter.
- Signed independence & conflict-of-interest declarations from every team member.

### C. Dependencies
- Identity (`User`, role ∈ ROLES) and tenancy (`Client`) seeded.
- Workflow templates seeded (`WorkflowTemplate` + `WorkflowStep`).

### D. Step-by-step workflow
Steps 01 → 02 → 03 (sequential, gated). Each step produces an `EngagementStep` record.

### E. Checklist items (per workflow step)
Implemented in `prisma/seed.mjs` `FULL_STEPS`:
- **STEP-01 Initialise client & engagement** — 16 sub-checks (client record, contacts, code, type, period, partner/manager/lead/reviewer, independence, engagement letter, workflow instantiation).
- **STEP-02 Define scope, objectives & constraints** — 17 sub-checks (scope statement, in/out scope systems & locations, objectives mapped to ISO/NIST/COBIT/CIS, regulatory drivers, materiality, deliverables, constraints, communication protocol, CMCA s.14/16 authorisation if VAPT in scope).
- **STEP-03 Generate evidence request list (PBC)** — 18 sub-checks (one per ER letter A–M, plus owner assignment, deadlines, channel, acknowledgement).

### F. Sub-checklist items
See seed; persisted as `WorkflowStep.checklist` (JSON `[{id,text,mandatory}]`) and rendered per step on `/engagements/[id]/steps/[stepId]`.

### G. Evidence requirements
Step-3 generates the PBC register from `EvidenceRequest` rows (ER-A-01 … ER-M-02). Each request has `ref`, `area` (A–M), `tag` (MUST/SHOULD), `description`, `owner`. Auditor uploads `EvidenceItem` records linked to one or more ERs.

### H. Validation & pass/fail
- Pass: every MUST checklist item ticked; engagement letter & independence declarations on file; templateId set; engagementSteps count = template steps count.
- Fail: any MUST item unticked → `Apply` button surfaces error banner ("Cannot complete: Mandatory checklist item … not done").

### I. Common mistakes
- Re-using a leaver as the named DPO contact.
- Assigning the Lead Auditor as the QA Reviewer.
- Setting `periodEnd` < `periodStart`.
- Skipping the CMCA authorisation when VAPT is in scope (hard stop at STEP-07).

### J. Findings capture
Independence breaches, missing engagement letter, scope-creep risk: open finding `F-ENG-XXX` immediately, severity High, owner Partner.

### K. Risk rating guidance
5×5 inherent × residual; Engagement-setup gaps default to High likelihood × Medium impact = 12 (Medium-High).

### L. Remediation guidance
Cure before fieldwork begins; partner-level approval required to proceed without cure.

### M. Retest
Re-confirm declarations and engagement letter; re-validate scope acceptance.

### N. Completion criteria
- STEP-01: engagement record persisted with all required fields, workflow steps instantiated.
- STEP-02: scope/objectives/regulatory drivers/deliverables persisted, CMCA letter on file if applicable.
- STEP-03: evidence request register issued and acknowledged.

### O. UI fields
- `Client name` text required, `Client code` text required-unique, `Sector` select, `Jurisdiction` text default KE.
- `Engagement code` text required-unique, `Audit type` select, `Period start/end` date required, `Partner/Manager/Lead/Reviewer` user select required.
- Per checklist item: checkbox with confirm-by-user log; per step: textarea Working Notes; per step: file upload Evidence; per step: select Status; per step: button Apply.

### P. Export fields
Engagement(code, clientName, period, partner, manager, scope, objectives, status), EngagementStep(code, title, status, startedAt, completedAt, checklistDone/total), EvidenceRequest(ref, area, owner, status).

### Q. Status model (EngagementStep.status)
`Pending → InProgress → InReview → Complete | Blocked | Skipped`.

### R. QA review points
Reviewer signs off Module-01 sign-off (`ModuleSignoff` row, module='01').

---

<a id="module-02"></a>
## Module 02 — Legal & Regulatory Mapping (DPA 2019 / ODPC / SASRA / CMCA / POCAMLA)

### A. Purpose
Map every applicable law and regulation to the engagement scope and verify compliance. Implemented as STEP-13 in the workflow.

### B. Inputs required
ER-C-01..C-10 (ODPC cert, DPO letter, Privacy Notice, ROPA, DSR register, DPIAs, transfer assessments, breach register, processor DPAs), ER-B-08 (Data Protection Policy), ER-B-09 (Retention schedule).

### C. Dependencies
STEP-03 (PBC issued), `AuthorityRef` & `CrosswalkEntry` seeded.

### D. Step-by-step workflow
**STEP-13 DPA 2019 & ODPC compliance review** — 37 sub-checks covering:
1. Registration & DPO (c1–c6) — ODPC cert, DPO letter, qualifications, independence, publication.
2. Privacy notice & lawful basis (c7–c12) — DPA s.29 disclosures, lawful basis per processing, consent capture & withdrawal, sensitive data under s.30/s.32.
3. ROPA (c13–c15) — coverage, content, currency.
4. DSR (c16–c18) — procedure, register, sample fulfilment.
5. DPIA (c19–c21) — methodology, completion for high-risk, remediation tracking.
6. Cross-border transfers (c22–c24) — inventory, lawful basis under s.48–50, transfer impact assessments.
7. Breach (c25–c28) — register, assessment, ODPC notification ≤72h, data-subject notification.
8. Processor DPAs (c29–c31) — coverage, s.42 clauses, sub-processor list.
9. Retention (c32–c34) — schedule, applied in practice, disposal evidence.
10. Security under s.41 / s.44 (c35–c36) — cross-ref ITGC/DB/DR.

### E–G. Checklist / sub-checks / evidence
See seed `STEP-13`; each sub-check cites a DPA section + ISO 27701 + NIST + COBIT.

### H. Validation
All ten DPA pillars (P1–P10 in `crosswalk`) evidenced or recorded as gap.

### I. Common mistakes
- Treating the privacy notice as covering ROPA (separate documents).
- Counting consent as the lawful basis for KYC (POCAMLA legal obligation is correct).
- Missing the 72-hour ODPC clock.
- DPA signed with vendor but missing s.42 clauses.

### J. Findings
Each gap → finding `F-DPA-XXX`, criteria cites the exact section.

### K. Risk rating
DSR breach, breach-notification miss, missing ROPA: Critical (5×5).

### L. Remediation
Owner DPO; SLA 30d for Critical/High DPA gaps.

### M. Retest
Re-inspect register/notification artefact; sample test on next DSR.

### N. Completion
DPA gap analysis working paper signed; findings registered with section citations.

### O. UI fields
Per sub-check: checkbox + evidence ref selector + notes; finding-creation shortcut button.

### P. Export
Findings export carries `criteria` (the cited section), `consequence` (the data-subject impact), `recommendation`.

### Q. Status model
EngagementStep status as above; finding status `Open → InProgress → Remediated → Closed | Reopened`.

### R. QA review
Reviewer must validate every High/Critical DPA finding before report issuance.

---

<a id="module-03"></a>
## Module 03 — Governance & ITGC

### A. Purpose
Test the IT general controls and governance posture the organisation depends on.

### B. Inputs required
ER-A-01..A-07 (governance), ER-B-01..B-12 (policies), ER-D-01..D-09 (identity), ER-E-01..E-05 (change), ER-F-01..F-04 (incidents), ER-G-01..G-02 (backup ops).

### C. Dependencies
STEP-03 issued.

### D. Workflow
**STEP-04 Governance & ICT governance review** (20 sub-checks): org charts, charters, ICT/Risk Committee operation, strategy, risk register, KRIs, internal audit ICT coverage, insurance, tone-from-the-top.
**STEP-05 ITGC review** (40 sub-checks):
- Policies & procedures (c1–c5).
- Joiners (c6–c8) — sample n=10.
- Movers (c9–c10) — sample n=10.
- Leavers (c11–c13) — sample n=10, 24h disablement.
- Privileged accounts (c14–c17) — list, ownership, separate accounts, monitored sessions.
- Authentication & MFA (c18–c21) — admins, remote, password policy, service accounts.
- Recertification (c22–c24) — coverage ≥95%, frequency, exceptions.
- SoD (c25–c26) — matrix, mitigations.
- Change management (c27–c29) — sample n=25, emergency path, ERP customisations.
- Patch & vuln (c30–c32) — SLA adherence, EOL, scan cadence.
- Operations & monitoring (c33–c36) — batch jobs, SIEM, log retention ≥12 months.
- Backup ops (c37–c39) — schedule vs RTO/RPO, 90d success ≥95%, off-site/immutable.
- Findings (c40).

### E–G. Checklist / sub-checks / evidence
See seed `STEP-04` and `STEP-05`. Each ITGC area cross-references its evidence request and crosswalk row (I1, I2, I3, I5, C1, C3, C5, O1, O3, B3, B4).

### H. Validation
Every sample (joiners 10, movers 10, leavers 10, change tickets 25) has documented test result; counts of exceptions logged.

### I. Common mistakes
Sampling fewer than n=10/n=25; testing only successful records; missing emergency-change retro-approval evidence.

### J. Findings
e.g. F-ITGC-001 "Leavers retain AD accounts >24h", criteria ISO A.5.18 + NIST AC-2.

### K. Risk
Privileged sprawl + no MFA = Critical.

### L. Remediation
Disable, recertify, harden MFA; long-term: PAM tooling.

### M. Retest
Re-pull AD export for sampled leavers; test MFA enforcement.

### N. Completion
ITGC working papers signed; sample evidence linked.

### O. UI fields
Same checklist UI; evidence selector picks `EvidenceItem` records linked to ER-D/E/F/G.

### P. Export
Working paper PDF + sample CSV.

### Q. Status
Standard step + finding status.

### R. QA
Reviewer checks sample sizes & exceptions arithmetic.

---

<a id="module-04"></a>
## Module 04 — Technical Testing

### A. Purpose
External + internal technical assurance: network architecture, vulnerability assessment, penetration testing across web/API/mobile/USSD.

### B. Inputs
ER-H-01..H-04 (network), ER-J-01..J-03 (mobile/USSD), CMCA s.14/16 authorisation letter.

### C. Dependencies
STEP-03 issued; for STEP-08, STEP-07 complete + authorisation letter.

### D. Workflow
**STEP-06 Network architecture review** — 23 sub-checks: diagram (current, dated), zones, edge devices, ruleset, any-any, ingress/egress to member-data zone, stale rules, change-tied approvals, mgmt interface exposure, IPS/IDS/WAF, VPN, wireless, external surface, DNS hygiene, TLS posture, findings.
**STEP-07 Vulnerability assessment** — 20 sub-checks: authorisation, target list signed, windows, abort contact, credentials, backups verified, server/endpoint/network/DB/web scans, dedup, FP validation, CVSS env score, EOL flag, default-cred flag, internet-exposed criticals, prioritised report, findings registered.
**STEP-08 Penetration testing** — 20 sub-checks: authorisation, RoE signed, PII masking, test accounts, ASVS L2, OWASP Top 10 A01–A10, AuthN/AuthZ tests, IDOR/BOLA, injection, crypto failures, API Top 10, MASVS L1, USSD flow, mobile-money sandbox, repro steps + screenshots + CVSS, CMCA risk classification, PII redaction, time logs, cleanup, debrief.

### E–G. Checklist / sub-checks / evidence
See seed STEP-06/07/08; cross-references N1, A2, A3, A4, A5, C5, ATT&CK, OWASP.

### H. Validation
Authorisation present; scope respected; reproduction steps in every finding; PII not exfiltrated.

### I. Common mistakes
Testing without authorisation (CMCA criminal exposure), exfiltrating PII for evidence, unbounded scans crashing production.

### J. Findings
F-VA-XXX / F-PT-XXX with CVSS + repro + affected assets.

### K. Risk
Internet-exposed critical = Critical. Authenticated SQLi on member DB = Critical.

### L. Remediation
Patch / config / code change; compensating WAF rule pending fix.

### M. Retest
Re-scan / re-exploit; require Pass before close.

### N. Completion
VA report + Pentest report filed; findings registered.

### O. UI
Step page lists checklist; evidence upload accepts CSV/JSON scan exports + PDF.

### P. Export
Findings include CVSS, vector, cite (OWASP, NIST, ISO).

### Q. Status
Step status; finding status.

### R. QA
Reviewer validates CVSS scoring & dedup.

---

<a id="module-05"></a>
## Module 05 — ERP / NAV Data Integrity

### A. Purpose
Validate ERP/Core Banking configuration & access (STEP-09), substantive data integrity (STEP-10), and database hardening (STEP-11).

### B. Inputs
ER-I-01..I-09 (ERP), ER-D-03 (ERP users), ER-D-04 (SQL logins), ER-E-05 (ERP releases).

### C. Dependencies
STEP-05 (ITGC) for STEP-09; STEP-09 for STEP-10/11.

### D. Workflow
**STEP-09 ERP config & access** — 27 sub-checks: version & EOL, license vs actual, customisation log, env separation, user list reconciled to HR, SUPER count justified, permission set enumeration, sensitive perm sets, SoD matrix x3 (loan, customer, user), Change Log Setup screenshot, system-wide enabled, key tables (Member/Customer, Loan, Bank Account, User, Permission), field-level on sensitive fields, sample report, retention ≥24 months, posting setups (general/customer/vendor/bank), No. Series, direct DB restricted, app service least-priv, findings.
**STEP-10 Data integrity** — 21 sub-checks: loan extract reconciled to GL, PAR vs SASRA, interest config, recompute n=25 (variance ≤KES 50), penalties n=10, disbursement vouchers n=10, member balances reconciled, bank recs n=3 months, stale items, TB ties, period-close, JE anomaly tests (weekend, round amounts, SUPER user, unsupported manual), duplicate members, orphan records, reversed entries, exception register.
**STEP-11 SQL Server review** — 16 sub-checks: version & support, sa renamed/disabled, mixed-mode justification, sysadmin enumerated, app service least-priv, direct logins restricted, TDE, backup encryption, TLS 1.2+, SQL Audit on sensitive tables, retention ≥12 months, backup chain unbroken 30d, restore tested 6m, sproc dynamic-SQL review, linked servers, findings.

### E–G. Checklist / sub-checks / evidence
See seed STEP-09/10/11; cross-references E1, E2, E5, ISO A.5.3/A.8.2/A.8.15/A.8.32/A.8.24, NIST AC-5/AC-6/AU-2/AU-12/SC-12/13/28, COBIT DSS06.

### H. Validation
Recomputation evidence captured; exceptions have monetary impact column; encryption verified by screenshot.

### I. Common mistakes
Trusting vendor-supplied permission set names; missing field-level Change Log; using sa for app connections; backup chain broken silently.

### J. Findings
F-ERP-XXX cite ISO A.8.15 + NIST AU-2 + DPA s.41/44 (the worked example `F-ERP-005` in seed shows the format).

### K. Risk
Change Log off on Member/Loan = Critical (regulatory + forensic).

### L. Remediation
Configure Change Log, SIEM alerts on SUPER changes, 24-month retention, vault sa.

### M. Retest
Re-execute the test and modify 10 fields under audit witness; verify Change Log entries and SIEM alerts.

### N. Completion
ERP config + data integrity + DB working papers signed.

### O. UI
Step page; evidence upload accepts XLSX/CSV (extracts) and PNG (screenshots).

### P. Export
Recomputation results + exception register CSV.

### Q. Status
Step + finding statuses.

### R. QA
Reviewer recomputes a sub-sample of n=5 loans independently.

---

<a id="module-06"></a>
## Module 06 — DR / Backup / Resilience

### A. Purpose
Validate that the organisation can recover from disruption within stated RTO/RPO.

### B. Inputs
ER-G-01..G-05 (backup schedule, 90d job reports, DR test report, BIA, RTO/RPO catalogue), ER-B-06 (backup policy), ER-B-07 (BCP/DR plan).

### C. Dependencies
STEP-03 issued.

### D. Workflow
**STEP-12 DR/BCP/Backup resilience review** — 23 sub-checks: policies current, BIA covers all critical processes, RTO/RPO assigned per process, dependencies mapped, schedule supports RPO, schedule per system, coverage (ERP/SQL/AD/M365/files/M-Banking/USSD), 90d success ≥95%, failure RCA, off-site copy, immutable/air-gapped, encryption at rest+transit, restore tested 6m + observed, runbook for ERP/SQL/AD/M-Banking, roles/call tree, DR test 12m + gaps tracked, member comms plan, vendor BCP/DR (cross-ref STEP-13 DPAs), insurance, findings.

### E–G. See seed STEP-12; crosswalk B1, B2, B3, B4, ISO 22301 8.2/8.4/8.5, ISO 27001 A.5.29/A.5.30/A.8.13, NIST CP-2/4/7/9.

### H. Validation
BIA + RTO/RPO + backup + restore + DR test all evidenced.

### I. Common mistakes
Backup success but no restore test; off-site copy on the same SAN; DR plan refers to retired hardware.

### J. Findings
F-DR-XXX cite ISO 22301 + ISO A.8.13.

### K. Risk
No restore test in 12m + no immutable copy = Critical (ransomware).

### L. Remediation
Schedule quarterly restore test; introduce immutable backup tier; refresh DR runbook.

### M. Retest
Observe a restore on a sample database; validate timing vs RTO.

### N. Completion
Resilience working paper signed; findings registered.

### O. UI
Step page; evidence upload accepts PDF reports + screenshots.

### P. Export
RTO/RPO catalogue + 90d job summary CSV.

### Q. Status
Step + finding statuses.

### R. QA
Reviewer challenges the recovery time stated by ICT vs the timing observed.

---

<a id="module-07"></a>
## Module 07 — Evidence & Working Papers

### A. Purpose
Govern how evidence is captured, numbered, tagged, custodied, signed, and frozen. Spans every fieldwork step.

### B. Inputs
All collected `EvidenceItem` records.

### C. Dependencies
Every fieldwork step (STEP-04..13).

### D. Workflow (cross-cutting; surfaces in `/evidence` and per step)
1. Each evidence item has unique ref `EVID-{YYMM}-{NNNN}` auto-allocated.
2. File hash (sha256) recorded on upload (`EvidenceItem.sha256`).
3. Item tagged to one or more `EvidenceRequest` refs and one or more `EngagementStep`s.
4. `CustodyEvent` row written on each receipt/transfer/access.
5. Reviewer notes captured on `EvidenceItem.reviewNotes`; reviewer signoff sets `reviewedBy` + `reviewedAt`.
6. Working paper auto-built per step from checklist responses + linked evidence.
7. On STEP-20 archive: evidence frozen (`status=Locked`).

### E. Checklist (per evidence item lifecycle)
- Uploaded with hash.
- Tagged to ER ref & step.
- Marked Confirmed / Sample / Final.
- Reviewer notes added.
- Reviewer signoff.
- Custody chain unbroken.

### F. Sub-checks
- File present and opens.
- Filename matches naming convention (see [§Evidence naming](#evidence-naming)).
- Hash matches recorded value.
- Source attestation captured (who provided, when, how).

### G. Evidence requirements
Self — this module governs evidence itself.

### H. Validation
Every Open finding has ≥1 linked evidence item; every step that requires evidence (`evidenceRefs` populated) has corresponding uploaded item.

### I. Common mistakes
Renaming files post-upload (hash mismatch), missing custody event on transfer, screenshot without timestamp, redacting after hashing.

### J. Findings
Evidence-handling lapses themselves are auditable: F-EVID-XXX (rare).

### K. Risk
Lost custody = High (admissibility / regulator).

### L. Remediation
Reupload with attestation; chain-of-custody affidavit if needed.

### M. Retest
N/A (process control); reviewer re-verifies completeness.

### N. Completion
All evidence items linked, hashed, tagged, reviewed, signed off.

### O. UI fields
- `Evidence ref` auto-readonly.
- `Filename` text readonly.
- `Sha256` text readonly.
- `Provided by` text required.
- `Source` text required.
- `Tagged ERs` multi-select required.
- `Linked steps` multi-select required.
- `Confidentiality` select (Public/Internal/Confidential/Restricted/PII) required.
- `Reviewer notes` textarea.
- `Reviewer signoff` button (Reviewer/Manager).

### P. Export
Evidence index (CSV) — ref, filename, sha256, ERs, steps, confidentiality, reviewer.

### Q. Status (EvidenceItem.status)
`Pending → Submitted → Confirmed → Locked | Rejected`.

### R. QA
Reviewer ensures every High/Critical finding has ≥2 corroborating evidence items where practicable.

---

<a id="module-08"></a>
## Module 08 — Reporting & Remediation

### A. Purpose
Convert observations into findings, build the risk register, define remediation actions, draft the report suite, secure partner sign-off.

### B. Inputs
All `Finding`, `RiskRegisterEntry`, `RemediationAction` rows for the engagement.

### C. Dependencies
STEP-04..13 substantively complete.

### D. Workflow
**STEP-14 Generate findings (CCCCRROD)** — 15 sub-checks: materiality, unique ref, Condition/Criteria/Cause/Consequence/Recommendation, 5×5 risk, sensitive-data overlay, owner, SLA target date (Crit 30d / High 60d / Med 90d / Low 180d), evidence refs attached, retest method documented, peer review, management comments.
**STEP-15 Build risk register** — 9 sub-checks: categorisation, inherent score, controls, residual score, treatment, owner role, linked findings, heat-map, top-10 summary.
**STEP-16 Remediation roadmap** — 9 sub-checks: action per finding, SMART action, named owner, target within SLA, dependencies, quick-wins flagged, compensating controls, residual risk re-scored, management acknowledgement.
**STEP-18 Generate reports** — 12 sub-checks: Executive Summary ≤4pp, Technical Report (full CCCCRROD), Risk Register XLSX+PDF, Compliance Report (DPA section-by-section + SASRA + ISO/NIST/COBIT), Remediation Tracker CSV, Retest Summary, peer review, firm template, PII redaction in exhibits, walkthrough + comments.
**STEP-19 Partner sign-off** — 8 sub-checks: Exec/Tech/Compliance/Risk all reviewed, module sign-offs complete, independence/EQR re-confirmed, approved for issuance, issuance letter signed.

### E–G. See seed; checklist drives UI on each step.

### H. Validation
- No finding missing a CCCCRROD element (server validation in `validateStepCompletion`).
- Every High/Critical finding has corresponding risk register entry.
- Every Open/Confirmed finding has ≥1 remediation action with date within SLA.

### I. Common mistakes
Recommendation = the criteria restated; owner = "ICT" (not specific); date = "ASAP"; missing peer review; PII visible in screenshots.

### J. Finding capture (via UI on `/findings/new`)
Fields: ref (auto), title, module, condition, criteria, cause, consequence, recommendation, owner, targetDate, likelihood (1–5), impact (1–5), sensitiveOverlay (bool), retestMethod, linked engagement, linked client.

### K. Risk rating
Severity = likelihood × impact, with sensitive-overlay bumping by one band.

### L. Remediation
`RemediationAction(findingId, engagementId, clientId, action, owner, targetDate, status)`; status `NotStarted → InProgress → Done | Blocked`.

### M. Retest
Module 09.

### N. Completion
Full report suite produced & peer-reviewed; partner signed; issuance letter sent.

### O. UI fields
Per finding: text inputs for each CCCCRROD element, sliders for L/I, datepicker for targetDate, multi-select for evidence refs, textarea for retestMethod, button "Convert observation".

### P. Export
- Executive Summary: PDF (HTML→PDF render).
- Technical Report: PDF + DOCX.
- Risk Register: XLSX + PDF.
- Remediation Tracker: CSV.
- Compliance Report: PDF (DPA mapping table + SASRA + ISO/NIST/COBIT).
- Full bundle: ZIP containing PDF + XLSX + CSV + JSON + DOCX + HTML + XML.

### Q. Status (Finding.status)
`Open → InProgress → Remediated → Closed | Reopened`.

### R. QA
Independent Reviewer (not Lead Auditor) signs every finding before report.

---

<a id="module-09"></a>
## Module 09 — Retest & Closure

### A. Purpose
Independently retest remediated findings, confirm closure or reopen, archive the engagement.

### B. Inputs
Findings flagged Remediated by management; remediation actions Done.

### C. Dependencies
STEP-16 complete.

### D. Workflow
**STEP-17 Retest** — 8 sub-checks: queue from remediation tracker, execute documented retest method, capture evidence, record Pass/Partial/Fail, on Pass close finding, on Partial raise sub-finding, on Fail re-plan, append summary.
**STEP-20 Archive** — 8 sub-checks: custody finalised, working papers frozen, retention set, disposal date scheduled, full export bundle generated (PDF+XLSX+CSV+JSON+DOCX+HTML+XML), engagement Archived, secure delivery to client, lessons-learned captured.

### E–G. See seed.

### H. Validation
Every Remediated finding has a `RetestResult` with method, result, evidence; archive blocked unless all open findings have either Closed or accepted-risk treatment.

### I. Common mistakes
Re-using management's own evidence as retest evidence; closing without independent observation; archiving with open Critical findings.

### J. Findings
None new (sub-findings allowed).

### K. Risk
N/A (closure).

### L. Remediation
N/A.

### M. Retest
This *is* retest.

### N. Completion
Engagement.archivedAt populated; status=Archived; export bundle on file.

### O. UI fields
Per retest: select method, file upload evidence, select Pass/Partial/Fail, textarea conclusion, link to closure date.

### P. Export
Retest summary CSV; final bundle ZIP.

### Q. Status (RetestResult.result)
`Pass | Partial | Fail`.

### R. QA
Reviewer + Partner re-confirm all closures before archive.

---

<a id="workflow-map"></a>
## End-to-end workflow map

```
[ENGAGEMENT SETUP]                            [LEGAL/REG]            [RESILIENCE]
  STEP-01 Initialise  ─┐                                            
  STEP-02 Scope       ─┼─► STEP-03 PBC ──┬──► STEP-13 DPA ─┐         
                                          │                  │         
[GOVERNANCE & ITGC]                       │                  │        ┌─► STEP-12 DR/BCP
  STEP-04 Governance ◄─┘                  │                  │        │
  STEP-05 ITGC ───────┐                   │                  │        │
                      │                   │                  │        │
[TECHNICAL]           │                   │                  │        │
  STEP-06 Network ◄───┘                   │                  │        │
  STEP-07 VA ◄─ STEP-06                   │                  │        │
  STEP-08 Pentest ◄─ STEP-07              │                  │        │
                                          │                  │        │
[ERP / NAV]                               │                  │        │
  STEP-09 ERP cfg ◄─ STEP-05              │                  │        │
  STEP-10 ERP data ◄─ STEP-09             │                  │        │
  STEP-11 SQL ◄─ STEP-09                  │                  │        │
                                          ▼                  ▼        ▼
                                  ┌─────────────────────────────────────────┐
                                  │    STEP-14 Findings (CCCCRROD)          │
                                  │       depends on STEP-04..13            │
                                  └─────────────────────────────────────────┘
                                                    │
                              ┌─────────────────────┼─────────────────────┐
                              ▼                     ▼                     ▼
                        STEP-15 Risk Reg     STEP-16 Roadmap       (STEP-17 Retest)
                                              │                            ▲
                                              ▼                            │
                                       STEP-18 Reports ──► STEP-19 Partner sign-off
                                                                │
                                                                ▼
                                                        STEP-20 Archive
```

---

<a id="isolation"></a>
## Client isolation rules

1. Every domain table that holds engagement data carries `clientId` (`Engagement`, `EvidenceItem`, `Finding`, `RemediationAction`, `RetestResult`, `RiskRegisterEntry`, `CustodyEvent`, `ModuleSignoff`).
2. All list queries filter by `clientId` derived from the URL path or session-selected client.
3. `EngagementStep` is reachable only via `/engagements/[engagementId]/...`; the page guards `engagementId` against the parent engagement's `clientId`.
4. RBAC role `ClientReadOnly` is additionally bound to a single `clientId` (future extension; today enforced by listing only their engagements).
5. Cross-client joins are not allowed in any export.
6. Audit trail (`AuditTrail.engagementId`) ensures forensic cross-client scoping.

---

<a id="evidence-naming"></a>
## Evidence naming & storage rules

- **Filename convention:** `{ENG-CODE}_{ER-REF}_{YYYYMMDD}_{shortdesc}.{ext}` — e.g., `ENG-DEMO-2026_ER-I-03_20260420_changelogsetup.png`.
- **System ref:** `EVID-{YYMM}-{NNNN}` allocated by DB autoincrement scoped to the engagement.
- **Hash:** sha256 computed at upload, stored on `EvidenceItem.sha256`.
- **Storage path (dev):** `/storage/{clientId}/{engagementId}/{evidenceId}-{filename}`.
- **Confidentiality tag:** required on upload (Public/Internal/Confidential/Restricted/PII).
- **Custody:** `CustodyEvent(evidenceId, action, actor, timestamp, notes)` written on every state change (RECEIVED/TRANSFERRED/ACCESSED/REVIEWED/LOCKED).
- **Immutability after archive:** once `EvidenceItem.status=Locked`, file is read-only and any access creates an ACCESSED custody event.

---

<a id="chain"></a>
## Finding → Remediation → Retest chain

- A `Finding` has 0..N `RemediationAction` rows.
- A `RemediationAction` has 0..N `RetestResult` rows.
- A `RetestResult` writes back `Finding.status` (`Closed` on Pass, `InProgress` on Partial, `Open` on Fail) and may create a sub-`Finding` for residual gaps.
- Closing a `Finding` is gated on at least one `RetestResult.result='Pass'` (Pass-with-compensating-control allowed if `RemediationAction.notes` documents control + reviewer signoff).
- The audit trail records every status flip (`AuditTrail.action='ADVANCE'`, entity `Finding`/`EngagementStep`).

---

<a id="exports"></a>
## Export structure

`/api/engagements/[id]/export/[kind]` produces:

| Kind | Format | Contents |
|------|--------|----------|
| `engagement` | JSON | Full engagement object graph (steps, findings, risks, remediations, retests, signoffs, evidence index). |
| `findings` | CSV | ref,title,module,condition,criteria,cause,consequence,recommendation,owner,targetDate,L,I,severity,sensitive,status,retestMethod. |
| `risks` | CSV | id,category,title,inherentL,inherentI,inherentScore,controls,residualL,residualI,residualScore,treatment,owner,linkedFindings. |
| `remediation` | CSV | id,findingRef,action,owner,targetDate,status,notes. |
| `evidence` | CSV | ref,filename,sha256,confidentiality,erRefs,linkedSteps,reviewer. |
| `executive` | PDF | Auto HTML-rendered summary. |
| `technical` | PDF + DOCX | Full report. |
| `compliance` | PDF | DPA section table + SASRA + ISO/NIST/COBIT crosswalk. |
| `bundle` | ZIP | All of the above. |
| `xml` | XML | Same shape as `engagement` JSON, XSD-validatable. |
| `html` | HTML | Standalone single-file report. |

---

<a id="db"></a>
## Database entities & relationships (current `prisma/schema.prisma`)

```
User 1─* Session
User 1─* AuditTrail

Client 1─* Engagement
Client 1─* EvidenceItem
Client 1─* Finding
Client 1─* RemediationAction

AuditType 1─* WorkflowTemplate
WorkflowTemplate 1─* WorkflowStep
WorkflowTemplate 1─* Engagement
WorkflowStep 1─* EngagementStep

Engagement 1─* EngagementStep
Engagement 1─* EvidenceItem
Engagement 1─* Finding
Engagement 1─* RemediationAction
Engagement 1─* ModuleSignoff
Engagement 1─* CustodyEvent
Engagement 1─* RiskRegisterEntry
Engagement 1─* RetestResult

Finding 1─* RemediationAction
RemediationAction 1─* RetestResult

EvidenceRequest (catalogue, ER-A-01..ER-M-02)
AuthorityRef (catalogue, AUTH-DPA-2019..AUTH-MITRE)
CrosswalkEntry (catalogue, G1..Cy4)
```

---

<a id="ui"></a>
## UI pages & navigation

```
/                                Dashboard (engagement progress, my next actions)
/login                           Cookie-session login
/clients                         Client list + create
/clients/[id]                    Client detail + engagements
/clients/[id]/engagements/new    Wizard (legacy; canonical at /engagements/new)
/engagements                     Engagement list across clients (admin-scoped)
/engagements/new                 Engagement wizard (Client+Template required)
/engagements/[id]                Engagement overview + Guided Next Action card
/engagements/[id]/workflow       Kanban board (Pending / InProgress / InReview / Complete / Blocked / Skipped)
/engagements/[id]/steps/[stepId] Step executor: checklist + checklist toggles + working notes + transitions + flash banners
/engagements/[id]/risk-register  Risk register table
/engagements/[id]/retest         Retest queue
/engagements/[id]/report         Report drafter
/findings                        All findings (cross-engagement, role-scoped)
/findings/[id]                   Finding detail
/findings/new                    New finding form (CCCCRROD)
/risks                           Top risks across engagements
/remediation                     Remediation tracker
/evidence                        Evidence index
/evidence/[id]                   Evidence item detail
/library                         Standards library (authorities + crosswalk)
/library/[slug]                  Authority detail
/crosswalk                       Crosswalk matrix
/compliance                      Compliance scorecard
/admin                           Admin landing
/admin/users                     Users & roles
/admin/audit-trail               Forensic audit trail
/api/auth/logout                 POST logout
/api/engagements/[id]/export/[kind]  Export endpoint
```

---

<a id="progression"></a>
## Checklist progression logic

1. A step is `Pending` until any checklist item is ticked or status manually moved.
2. Auto-promote to `InProgress` on first action.
3. To advance to `Complete`, validator (`validateStepCompletion`) must return valid:
   - All checklist items with `mandatory=true` are done.
   - All steps listed in `prerequisites` are `Complete` or `Skipped`.
4. `Apply` button calls `advanceStep`; on validation fail, redirect with flash banner showing exact unmet criteria.
5. `Skipped` allowed only if `ownerRole` ≥ Manager and notes contain justification ≥ 50 chars.
6. `Blocked` requires `blockedReason`.

---

<a id="gates"></a>
## Validation & gatekeeping rules

- **Authorisation gate** (STEP-07/08): blocked unless CMCA s.14/16 auth letter linked as evidence.
- **Independence gate** (STEP-19): blocked unless every team member has independence declaration linked.
- **Findings gate** (STEP-18): blocked unless every Open/InProgress finding has CCCCRROD complete.
- **Sign-off gate** (STEP-19): only `Partner` may transition; only `Reviewer`/`Manager` may produce reports.
- **Archive gate** (STEP-20): blocked unless all findings are `Closed` or `Accepted` with documented compensating control.
- **Role rank gate** (`canAdvanceStep`): user role rank ≥ step ownerRole rank; `ClientReadOnly` always denied.

---

<a id="trail"></a>
## Audit trail model

`AuditTrail(id, userId?, actorEmail, action, entityType, entityId, engagementId?, details JSON, createdAt)`.
Actions emitted by `lib/trail.ts.logTrail` (errors swallowed):
- `LOGIN`, `LOGOUT`
- `CREATE`, `UPDATE`, `DELETE`
- `ADVANCE` (step transitions, finding status flips)
- `UPLOAD` (evidence)
- `SIGNOFF` (module/partner)
- `EXPORT` (generated report bundle)

Surfaced at `/admin/audit-trail` (Admin/Partner/Manager). Filters: engagement, user, entity type, date range. Exportable as CSV.

---

## Mapping back to the implementation

| Spec section | Code reference |
|--------------|----------------|
| Workflow templates | [prisma/seed.mjs](../prisma/seed.mjs) `templates`, `FULL_STEPS` |
| Step executor | [app/engagements/[id]/steps/[stepId]/page.tsx](../app/engagements/%5Bid%5D/steps/%5BstepId%5D/page.tsx) |
| Validation | [lib/workflow.ts](../lib/workflow.ts) `validateStepCompletion`, `advanceStep`, `nextActionableStep` |
| RBAC | [lib/auth.ts](../lib/auth.ts) `ROLE_RANK`, `canAdvanceStep`, `canApprove`, `canManageUsers` |
| Workflow board + recovery | [app/engagements/[id]/workflow/page.tsx](../app/engagements/%5Bid%5D/workflow/page.tsx) |
| Engagement wizard | [app/engagements/new/page.tsx](../app/engagements/new/page.tsx) |
| Findings | [app/findings/new/page.tsx](../app/findings/new/page.tsx) |
| Exports | [app/api/engagements/[id]/export/[kind]/route.ts](../app/api/engagements/%5Bid%5D/export/%5Bkind%5D/route.ts) |
| Audit trail | [lib/trail.ts](../lib/trail.ts), [app/admin/audit-trail/page.tsx](../app/admin/audit-trail/page.tsx) |
| Diagnostics | [scripts/diag.mjs](../scripts/diag.mjs) |
