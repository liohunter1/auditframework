# Module 2 — Legal & Regulatory Mapping (Kenya DPA Compliance Engine)

**Authority Anchor:** AUTH-DPA-2019, AUTH-DPA-GR-2021, AUTH-DPA-CP-2021, AUTH-DPA-RG-2021, AUTH-SSA-2008, AUTH-SSR-2010, AUTH-COFA-2003, AUTH-PEN-2010, AUTH-ISO27701, AUTH-NIST-CSF (GV).

---

## 1. Purpose

Translate Kenyan law and ODPC guidance into **executable audit tests** that any later module can run, with evidence requirements, pass/fail criteria, and remediation wording. This is the OS's "compliance engine" — every other module pulls test fragments from this matrix.

## 2. Scope

- Kenya Data Protection Act, 2019 (full)
- Data Protection (General) Regulations, 2021
- Data Protection (Complaints Handling and Enforcement) Regulations, 2021
- Data Protection (Registration of Controllers and Processors) Regulations, 2021
- Sacco Societies Act 2008 + SASRA regulations: ICT, internal control, BCP and risk management expectations
- Sector-applicable AML/CFT (POCAMLA 2009) record-keeping interaction with personal data
- Computer Misuse and Cybercrimes Act, 2018 (interaction with logging, evidence, and breach notification)

## 3. Dependencies

- Module 0 Authority Register
- Module 1 Engagement Setup completed

## 4. Preconditions

- ICT Policy, Information Security Policy, Data Protection Policy, Privacy Notice, Retention Schedule received
- DPO interview scheduled

## 5. Inputs

| # | Input | Source |
|---|-------|--------|
| I1 | All policies above | SACCO |
| I2 | Privacy notice as published to members (website, branch posters, app) | SACCO |
| I3 | Sample member onboarding form (consent capture) | SACCO |
| I4 | Vendor list with data sharing details | SACCO |
| I5 | Cross-border transfer register (if any) | SACCO |
| I6 | Breach register (last 24 months) | SACCO |
| I7 | DSAR register (last 24 months) | SACCO |
| I8 | DPIA register | SACCO |
| I9 | ODPC registration certificate | SACCO |
| I10 | Latest SASRA inspection report | SACCO |

## 6. Roles

| Role | Responsibility |
|------|----------------|
| Lead Auditor | Owns matrix execution |
| Junior Auditor | Collects evidence, runs tests, populates evidence map |
| DPO (SACCO) | Primary interviewee |
| Legal Counsel (SACCO or external) | Validates interpretation where ambiguous |

---

## 7. Master Compliance Matrix (DPA + SASRA)

> Each row is a self-contained audit test. Column legend:
> - **REQ-ID**: unique requirement ID used in Findings
> - **Source**: Authority Register reference
> - **What good looks like**: pass criteria
> - **Common failures**: what auditors typically observe
> - **Test method**: how to execute
> - **Evidence**: what to collect
> - **Severity if failed**: default rating

### 7.1 Lawful Processing & Consent

| REQ-ID | Source | Plain meaning | What good looks like | Common failures | Test method | Evidence | Default severity |
|--------|--------|---------------|----------------------|------------------|-------------|----------|------------------|
| REQ-DPA-30-01 | DPA s.30 | Personal data is processed only on a lawful basis (consent, contract, legal obligation, vital interests, public interest, legitimate interests). | Each processing activity in the SACCO has a documented lawful basis in the Record of Processing Activities (ROPA). | No ROPA; lawful basis defaults to "consent" for everything (incorrect). | Request ROPA. Sample 10 processing activities (e.g., loan application, KYC, marketing SMS, CCTV). For each, ask DPO which lawful basis applies and why. | ROPA, sample basis assessments | High |
| REQ-DPA-28-01 | DPA s.28 | Where consent is the basis, it must be free, specific, informed, unambiguous, and revocable. | Onboarding form has separate, opt-in tick boxes for marketing vs. service; revocation channel is operational. | Single bundled consent for "everything"; pre-ticked boxes; no revocation mechanism. | Inspect 10 recent onboarding forms (hardcopy + digital). Test the "withdraw consent" path end-to-end. | Form copies, screen recording of withdrawal flow | High |
| REQ-DPA-28-02 | DPA s.28(2) | Consent for children (<18) requires parental/guardian consent. | Junior member onboarding captures guardian ID + signature + relationship verification. | Junior accounts opened with only minor's details. | Sample 10 junior member files. | Onboarding files | High |
| REQ-DPA-31-01 | DPA s.31 | Sensitive personal data (health, biometric, etc.) needs explicit consent or another specific basis. | If biometric login on mobile app: explicit, separate consent screen, alternative non-biometric method available. | Biometric required without alternative; no explicit consent. | Inspect mobile app onboarding. | App screen recording, consent log | High |

### 7.2 Notice & Transparency

| REQ-ID | Source | Plain meaning | Good | Failures | Test | Evidence | Severity |
|--------|--------|---------------|------|----------|------|----------|----------|
| REQ-DPA-29-01 | DPA s.29 | Data subject must be informed at collection: identity of controller, purpose, recipients, retention, rights, complaint channel. | Privacy notice covers all 9 statutory elements; available in branch, website, app, onboarding form. | Notice missing retention period; missing complaint channel; English-only in a multilingual member base. | Check notice against statutory checklist (see §8). | Notice copies | Medium |
| REQ-DPA-29-02 | DPA s.29 | Notice provided **before** collection. | Notice presented before form submission, not after. | Notice linked at footer only; user signs without seeing it. | Walkthrough of onboarding (in-branch + digital). | Walkthrough notes, screenshots | Medium |

### 7.3 Data Subject Rights

| REQ-ID | Source | Right | Pass | Failure | Test | Evidence | Severity |
|--------|--------|-------|------|---------|------|----------|----------|
| REQ-DPA-26-01 | DPA s.26(a) | Right to be informed | See REQ-DPA-29-01 | — | — | — | — |
| REQ-DPA-26-02 | DPA s.26(b) | Right to access (DSAR) | DSAR fulfilled within statutory timeline; identity verification process documented; format is intelligible. | No DSAR register; no SLA; identity not verified. | Submit a controlled test DSAR (with DPO knowledge) and time the response. Inspect DSAR register for last 12 months. | DSAR register, test DSAR response | High |
| REQ-DPA-26-03 | DPA s.26(c) | Right to object (e.g., marketing) | Object is honoured within reasonable time; suppression list maintained. | Marketing SMS continue after objection. | Submit a controlled objection; verify suppression. | Objection log, SMS gateway suppression list | High |
| REQ-DPA-26-04 | DPA s.26(d) | Right to correction & deletion | Process exists; deletion balanced against retention obligations (e.g., AML 7-year). | Deletion refused without legal basis; or deletion done while retention is required. | Inspect 5 correction requests, 5 deletion requests. | Tickets, NAV change-log entries | High |

### 7.4 Data Protection Principles (s.25)

| REQ-ID | Principle | Test | Evidence | Severity |
|--------|-----------|------|----------|----------|
| REQ-DPA-25-A | Lawfulness, fairness, transparency | See §7.1, §7.2 | — | — |
| REQ-DPA-25-B | Purpose limitation | Sample 5 datasets used by SACCO and confirm use matches stated purpose. Test: is member contact data used for non-consented marketing by a partner? | ROPA, marketing campaign list | High |
| REQ-DPA-25-C | Minimisation | Inspect onboarding form for fields not justified by stated purpose (e.g., spouse income for a non-loan member). | Form, ROPA | Medium |
| REQ-DPA-25-D | Accuracy | Inspect process for member-initiated correction; check NAV master data update workflow. | Procedure, NAV change log | Medium |
| REQ-DPA-25-E | Storage limitation | Inspect Retention Schedule. Sample 5 categories and verify deletion/anonymisation in NAV / file shares. | Schedule, deletion evidence | High |
| REQ-DPA-25-F | Integrity & confidentiality | Cross-references Module 3, 4, 5, 7 controls. | — | — |

### 7.5 Security Safeguards (s.41, s.44)

| REQ-ID | Source | Requirement | Test | Evidence | Severity |
|--------|--------|-------------|------|----------|----------|
| REQ-DPA-41-01 | DPA s.41 | Implement appropriate technical & organisational measures (TOMs) considering nature, scope, context, purpose, risk. | Map Modules 3, 4, 5, 6 control results to this requirement. | Cross-module summary | — |
| REQ-DPA-44-01 | DPA s.44 | Specifically: pseudonymisation/encryption, confidentiality/integrity/availability/resilience, restoration, regular testing. | Encryption-at-rest on NAV DB? Encryption-in-transit on USSD/mobile? Restore tests in last 12 months? | Module 4 + 5 + 6 evidence | High |

### 7.6 DPIA (s.31, s.41)

| REQ-ID | Trigger | Test | Evidence | Severity |
|--------|---------|------|----------|----------|
| REQ-DPA-31-DPIA | Large-scale processing of sensitive data, profiling, automated decisioning (e.g., automated loan scoring), new technology (e.g., biometric login) | Inspect DPIA register; sample one DPIA for completeness (description, necessity & proportionality, risks, safeguards, DPO opinion). | DPIA documents | High |

### 7.7 Data Protection by Design & by Default (s.42)

| REQ-ID | Requirement | Test | Evidence | Severity |
|--------|-------------|------|----------|----------|
| REQ-DPA-42-01 | New systems / changes consider DPA at design stage | Request last 3 system change requests; check if DPIA / privacy review was performed. | Change records | Medium |

### 7.8 Controller–Processor & Third Parties (s.42, s.30)

| REQ-ID | Requirement | Test | Evidence | Severity |
|--------|-------------|------|----------|----------|
| REQ-DPA-42-DPA | Data Processing Agreement (DPA contract) with every processor (cloud host, USSD aggregator, SMS gateway, debt collector, marketing agency, IT vendor). | Inventory processors; sample 5 contracts; verify they include: subject matter, duration, nature & purpose, data types, controller obligations, processor obligations (s.42(2) elements: confidentiality, security, sub-processors, assistance with DSARs, deletion at end, audits). | Contracts, vendor register | High |

### 7.9 Cross-Border Transfers (s.48–50)

| REQ-ID | Requirement | Test | Evidence | Severity |
|--------|-------------|------|----------|----------|
| REQ-DPA-48-01 | Transfer outside Kenya only with adequate safeguards or one of the s.49 conditions | Identify cloud services hosted outside Kenya (e.g., O365, AWS, mobile push notification providers). For each: legal basis, safeguard mechanism (contract, BCRs, consent), DPIA. | Transfer register | High |

### 7.10 Breach Notification (s.43)

| REQ-ID | Requirement | Test | Evidence | Severity |
|--------|-------------|------|----------|----------|
| REQ-DPA-43-01 | Notify ODPC without delay (and within 72 hours where feasible per General Regs) and affected data subjects where high risk | Inspect breach register, IR plan, training records. Run a tabletop exercise with IT + DPO. | IR plan, register, tabletop minutes | High |

### 7.11 Registration (s.40)

| REQ-ID | Requirement | Test | Evidence | Severity |
|--------|-------------|------|----------|----------|
| REQ-DPA-40-01 | Mandatory registration with ODPC where thresholds met | Inspect ODPC certificate; verify category, validity. | Certificate | Critical if absent |

### 7.12 SASRA ICT & Risk Expectations (regulatory overlay)

| REQ-ID | Source | Requirement | Test | Evidence | Severity |
|--------|--------|-------------|------|----------|----------|
| REQ-SAS-ICT-01 | AUTH-SSR-2010 | Documented ICT policy approved by Board | Inspect policy, approval minute, last review date (≤ 12 months). | Policy + minute | Medium |
| REQ-SAS-ICT-02 | AUTH-SSR-2010 | Board ICT/Risk oversight | Sample 4 quarterly ICT reports to Board/ICT Committee. | Reports | Medium |
| REQ-SAS-ICT-03 | AUTH-SSR-2010 | BCP/DR plan tested | See Module 6 | Module 6 evidence | High |
| REQ-SAS-ICT-04 | AUTH-SSR-2010 | Independent systems audit (this engagement satisfies in part) | Engagement letter | EV-01-002 | — |
| REQ-AML-01 | AUTH-PEN-2010 | KYC/CDD records retained 7 years | Inspect retention vs deletion practice in NAV | Retention schedule + NAV evidence | High |

---

## 8. Statutory Privacy-Notice Checklist (DPA s.29)

For every channel where personal data is collected, the notice must contain:

1. Identity and contact of the controller (Client SACCO, address, email)
2. Contact of the DPO
3. Purpose of the processing
4. Lawful basis
5. Categories of personal data
6. Recipients or categories of recipients (e.g., SASRA, CRBs, M-PESA aggregator)
7. Retention period (or criteria)
8. Rights of the data subject (access, correction, deletion, objection, portability, complaint to ODPC)
9. Source of the data (if not collected from the subject)
10. Whether providing data is statutory/contractual and consequence of refusal
11. Existence of automated decision-making / profiling, if any (e.g., automated loan scoring)
12. Cross-border transfer information
13. Right to lodge a complaint with ODPC (with contact)

Score each notice 0–13. Anything below 11/13 → Medium finding; below 9/13 → High.

## 9. Step-by-step execution

1. **Day 1** — Read all policies. Build the ROPA together with DPO if missing (this is itself a deliverable).
2. **Day 2** — Run the matrix §7.1–§7.4 with the DPO interview using [Templates/DPO-Interview-Guide.md](Templates/DPO-Interview-Guide.md).
3. **Day 3** — Conduct controlled DSAR + objection tests; observe onboarding in branch.
4. **Day 4** — Vendor/processor contract sample.
5. **Day 5** — Breach tabletop with IT+DPO.
6. **Day 6** — Map all results to the Compliance Evidence Map.

## 10. Decision points

- If ODPC registration absent and required → **immediate Critical finding**, escalate to CEO same day.
- If no DPO and SACCO meets s.24 threshold → **High finding**.
- If SACCO refuses to allow controlled DSAR test → record as scope limitation in Module 8.

## 11. Risk considerations

- DPA test traffic (controlled DSAR) might trigger real customer-care workflows. Coordinate with DPO; use a clearly identified test member account.

## 12. Evidence collection

| Evidence ID | What |
|-------------|------|
| EV-02-001 | All policies (versioned) |
| EV-02-002 | Privacy notices (all channels) |
| EV-02-003 | ROPA |
| EV-02-004 | DSAR register + test DSAR response pack |
| EV-02-005 | Objection register |
| EV-02-006 | Vendor/processor contracts (sampled) |
| EV-02-007 | Cross-border transfer register |
| EV-02-008 | Breach register + tabletop minutes |
| EV-02-009 | DPIA register + sampled DPIA |
| EV-02-010 | ODPC registration certificate |
| EV-02-011 | DPO appointment letter & job description |
| EV-02-012 | Retention schedule |

## 13. Compliance Evidence Map (output table)

| REQ-ID | Status (Compliant / Partial / Non-Compliant / N/A) | Evidence ID | Finding ID | Owner | Target date |
|--------|----------------------------------------------------|-------------|------------|-------|-------------|

(Populated during fieldwork; this is the artifact that goes into Module 8.)

## 14. Common failure scenarios in Kenyan SACCOs (be alert)

1. Privacy notice copied from another SACCO without adapting to Client processing.
2. ROPA exists only as a one-page list; lawful basis is "consent" for everything.
3. M-PESA paybill data treated as "not personal data" (it is — DPA definition includes any identifier).
4. CRB data sharing without explicit notice or basis.
5. Marketing SMS with no opt-out mechanism.
6. WhatsApp groups used for member service, leaking personal data to staff personal devices.
7. Junior member accounts opened without verifying guardian relationship.
8. DPO role assigned to ICT Manager (conflict of interest).
9. No DPIA for the mobile banking app or biometric login.
10. No DPA/DPP clauses in IT vendor contracts.

## 15. Validation checks

- Cross-check every "Compliant" judgment against at least one evidence item.
- Senior Auditor reviews 100% of "Critical" and "High" judgments.
- DPO countersigns the final Compliance Evidence Map.

## 16. Completion criteria

- Compliance Evidence Map populated for every REQ-ID
- All "Non-Compliant" rows have a Finding ID assigned and feed into Module 8

## 17. Reporting outputs

- Compliance Evidence Map (matrix)
- DPA Heatmap (grouped by principle)
- Top-10 DPA gaps memo for the Board

## 18. Retest procedures

For each non-compliant REQ-ID, the retest re-runs the same Test method with new evidence. See [09-Retest-Closure.md](09-Retest-Closure.md).

## 19. Regulatory implications

- Critical/High DPA gaps may attract ODPC enforcement (DPA s.58–63: penalties up to KES 5M or 1% annual turnover, whichever is lower).
- SASRA may cite ICT/risk control failures in supervisory ratings.

## 20. Data Protection considerations (this module's own data handling)

The compliance evidence itself contains personal data (e.g., DSAR responses, sample onboarding forms). Handle per Module 7. Redact member identifiers in the final report's appendices.

---

## Completeness Checklist
- [ ] All REQ-IDs in §7 have a status
- [ ] ODPC registration verified
- [ ] DPO interview completed and signed minutes filed

## Missing-Information Checklist
- [ ] ROPA (build if missing — flag as finding)
- [ ] Cross-border transfer register

## Validation Checklist
- [ ] Senior Auditor sign-off on matrix
- [ ] DPO countersignature

## Assumptions Register
| # | Assumption |
|---|------------|
| A-02-1 | DPA General Regs 72-hour breach window applies as currently published |
| A-02-2 | SACCO meets s.40 registration threshold |

## Open Risks
| # | Risk |
|---|------|
| OR-02-1 | Possible regulatory action if ODPC registration absent |

## Dependencies
- Module 1 complete
- DPO interview slot

## Recommended Next Steps
Proceed to [03-Governance-ITGC.md](03-Governance-ITGC.md).
