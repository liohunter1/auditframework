# Module 1 — Engagement Setup

**Authority Anchor:** AUTH-COFA-2003 (authorisation to test), AUTH-DPA-2019 s.30/s.42/s.44 (lawful processing & security of audit data), AUTH-ISO27001 A.5.19–A.5.21 (supplier/third-party relationships — *the auditor IS a third party for the SACCO*), AUTH-COBIT MEA03 (assurance engagement governance).

---

## 1. Purpose

Establish the legal, contractual, technical, and data-protection foundation required before any audit procedure is performed. **No technical or data collection action is permitted before this module is completed and signed.**

## 2. Scope of this module

- Engagement letter & confidentiality
- Rules of Engagement (RoE) for technical testing
- Scope confirmation (systems, locations, channels, time windows)
- Evidence request list (ERL)
- Personal-data handling protocol for the audit team
- Kickoff meeting and stakeholder map

## 3. Dependencies

- Board Audit Committee resolution authorising the engagement (minute reference required)
- SACCO has appointed (or is in the process of appointing) a DPO per DPA s.24
- ICT Manager and Risk Officer named as engagement counterparts

## 4. Preconditions (gate checks)

| # | Check | Pass criteria | If fail |
|---|-------|---------------|---------|
| P1 | Board minute authorising audit | Signed minute on file | STOP — no work begins |
| P2 | Engagement letter executed | Signed by SACCO CEO + Engagement Partner | STOP |
| P3 | RoE signed for any technical testing | Signed by ICT Manager + CEO | Limit to non-technical work only |
| P4 | NDA / confidentiality in place | Per-team-member NDA | Members without NDA cannot access data |
| P5 | DPO informed and consulted | DPO email acknowledgement | Escalate to CEO |

## 5. Inputs required from SACCO

| # | Item | Why |
|---|------|-----|
| I1 | SASRA licence & most recent supervisory letter | Confirms regulated status & known issues |
| I2 | ODPC registration certificate (or evidence of application) | Confirms controller registration (DPA s.40) |
| I3 | Organisation chart, ICT org chart | Roles, segregation baseline |
| I4 | Current ICT Policy, Information Security Policy, Data Protection Policy | Module 2/3 baseline |
| I5 | High-level network diagram (current) | Module 4 scoping |
| I6 | List of systems & vendors (NAV 2017, mobile banking app, USSD aggregator, AD, email, firewall, etc.) | Module 1 system inventory |
| I7 | Last internal audit report and external audit management letter | Prior issues |
| I8 | Last DR test report (if any) | Module 6 baseline |
| I9 | Incident register (last 24 months) | Module 3 |
| I10 | Member statistics (count, branches) | Sampling sizes |

## 6. Roles & responsibilities (this module)

| Role | Responsibility |
|------|----------------|
| Engagement Partner | Signs engagement letter, RoE, accepts residual risk |
| Lead Auditor | Drives kickoff, confirms scope, owns ERL |
| Junior Auditor | Logs every received item into [Templates/Evidence-Request-Tracker.md](Templates/Evidence-Request-Tracker.md) |
| SACCO CEO | Final authority on scope and authorisation |
| SACCO ICT Manager | Operational counterpart, escorts testers |
| SACCO DPO | Co-approves any handling of personal data, validates redaction approach |

## 7. Step-by-step procedure (junior-auditor view)

### Step 1 — Confirm authorisation in writing
1. Obtain copy of Board Audit Committee resolution.
2. File under `01-Engagement/Authorisation/` with Evidence ID `EV-01-001`.
3. Verify it names the engagement firm and the scope.
4. **Why it matters:** without it, technical testing may breach the **Computer Misuse and Cybercrimes Act, 2018, s.14** (unauthorised access).
5. **Success looks like:** dated, signed minute referencing the engagement firm by name.
6. **Failure looks like:** verbal authorisation, undated minute, scope ambiguous.
7. **Common mistake:** accepting a CEO email as a substitute for Board authorisation when the SACCO's policies require Audit Committee approval.

### Step 2 — Execute Engagement Letter
1. Use [Templates/Engagement-Letter.md](Templates/Engagement-Letter.md).
2. Confirm objectives, scope, deliverables, timelines, fees, limitations, confidentiality, data protection clause.
3. **Mandatory clauses** (see template): DPA controller-processor (auditor as processor of personal data while on engagement, per DPA s.42), retention of audit working papers, return/destruction of personal data on closure.
4. Both parties sign before any field activity.

### Step 3 — Negotiate and sign Rules of Engagement (RoE) for technical testing
Use [Templates/Rules-of-Engagement.md](Templates/Rules-of-Engagement.md). RoE must specify:
- Authorised testers (named individuals, with national ID + firm ID)
- Authorised source IPs / VPN endpoints
- Authorised target IPs / hostnames / URLs / mobile app package IDs
- Test windows (date/time, with off-hours preference for intrusive tests)
- Excluded actions (e.g., no DoS, no password cracking on production accounts, no exploitation that modifies data, no social engineering of customers)
- Emergency stop contact (24/7 phone)
- Incident escalation path
- Evidence handling for any personal data accidentally observed
- Liability and insurance reference

**Decision point:** if SACCO refuses any clause (e.g., "no out-of-hours testing"), document residual risk and have CEO sign acceptance. If the limitation prevents meaningful assurance, escalate to Engagement Partner before proceeding.

### Step 4 — Confirm scope (systems, channels, locations)
1. Hold a 60-minute scoping workshop with ICT Manager + Risk Officer.
2. Use [Templates/Scope-Confirmation.md](Templates/Scope-Confirmation.md).
3. Walk through every system in input I6 and decide: **In scope / Out of scope / Conditional**.
4. For each in-scope system, capture: owner, hostname/URL, network zone, contains personal data (Y/N), criticality, integration partners.
5. Have CEO and ICT Manager sign the completed scope sheet.
6. **Red flag:** ICT Manager cannot list all systems from memory and no asset register exists → record open finding `F-01-AR-001` (no asset inventory; ISO 27001 A.5.9).

### Step 5 — Issue Evidence Request List (ERL)
1. Use [Templates/Evidence-Request-List.md](Templates/Evidence-Request-List.md).
2. Tag each request: `MUST` (engagement cannot proceed without it), `SHOULD`, `NICE`.
3. Set per-item due dates (typically 5–7 working days).
4. Specify delivery channel: **secure** only (encrypted file transfer, sealed USB with chain-of-custody, or auditor-controlled SFTP). **Email of personal data is prohibited.**
5. Track in [Templates/Evidence-Request-Tracker.md](Templates/Evidence-Request-Tracker.md).

### Step 6 — Establish data-handling protocol for the audit team
This is enforced because the auditor becomes a **data processor** under DPA s.42 the moment personal data is received.

1. Designate a single encrypted evidence vault (see Module 7).
2. Apply the principle of **least exposure**: request the minimum personal data needed; prefer pseudonymised extracts (e.g., member IDs hashed) for analytics.
3. Forbid personal data on personal devices, public cloud (Dropbox, personal Google Drive), or unencrypted USB.
4. Define retention: working papers retained for the period required by the engagement firm's QA standards and Kenyan record-keeping law (`[VERIFY firm policy and ICPAK guidance]`); personal data destroyed within 30 days of report acceptance unless required for litigation hold.
5. Log every access to personal data in the Evidence Access Log (Module 7).

### Step 7 — Kickoff meeting
1. Use [Templates/Kickoff-Agenda.md](Templates/Kickoff-Agenda.md).
2. Attendees: CEO, ICT Manager, Risk Officer, DPO, Internal Audit, Engagement Partner, Lead Auditor.
3. Walk through scope, RoE, ERL, escalation, communication cadence (weekly status, immediate escalation for critical findings).
4. Capture minutes; circulate within 24 hours; obtain written acknowledgement.

### Step 8 — Stakeholder & contact map
1. Build a single page contact list: name, role, phone, email, after-hours contact, escalation backup.
2. Distribute to all engagement team members.
3. **Common mistake:** missing after-hours contact → testing halts when something breaks at 22:00.

## 8. Decision points

| # | Decision | Trigger | Outcome |
|---|----------|---------|---------|
| D1 | Proceed with technical testing? | RoE signed? | Yes → Module 4. No → text-only review |
| D2 | DPIA needed before audit data processing? | Will auditor process sensitive data (DPA s.31)? | Yes → DPIA in Module 2 before fieldwork |
| D3 | Scope expansion? | New system found mid-engagement | Change-request signed by CEO before testing |

## 9. Risk considerations

| Risk | Mitigation |
|------|------------|
| Auditor accidentally accesses out-of-scope system | RoE explicit allow-list; test from named source IPs only |
| Auditor receives more personal data than needed | Minimisation in ERL; redaction at source where possible |
| Engagement scope creep | Formal change-control; CEO sign-off |
| SACCO staff treat auditor email as approval channel | Single official communication channel + change log |

## 10. Evidence collection requirements (this module)

| Evidence ID | What | Storage |
|-------------|------|---------|
| EV-01-001 | Board authorisation minute | `01-Engagement/Authorisation/` |
| EV-01-002 | Signed engagement letter | `01-Engagement/Contract/` |
| EV-01-003 | Signed RoE | `01-Engagement/Contract/` |
| EV-01-004 | Signed scope confirmation | `01-Engagement/Scope/` |
| EV-01-005 | Issued & acknowledged ERL | `01-Engagement/ERL/` |
| EV-01-006 | Kickoff minutes (signed) | `01-Engagement/Kickoff/` |
| EV-01-007 | Stakeholder contact list | `01-Engagement/Contacts/` |
| EV-01-008 | DPO acknowledgement of audit data handling | `01-Engagement/DPA/` |

## 11. Sample outputs

See:
- [Templates/Engagement-Letter.md](Templates/Engagement-Letter.md)
- [Templates/Rules-of-Engagement.md](Templates/Rules-of-Engagement.md)
- [Templates/Scope-Confirmation.md](Templates/Scope-Confirmation.md)
- [Templates/Evidence-Request-List.md](Templates/Evidence-Request-List.md)
- [Templates/Kickoff-Agenda.md](Templates/Kickoff-Agenda.md)

## 12. Common failure scenarios

1. RoE signed by ICT Manager only (not CEO) → testing later disputed.
2. Scope sheet listing "all systems" without specifics → impossible to scope safely.
3. ERL sent by email asking for full member database → DPA breach by the *auditor*.
4. No after-hours contact → emergency stop impossible.
5. Verbal authorisation only → potential CMCA s.14 offence.

## 13. Validation checks (Senior Auditor sign-off)

- [ ] All 8 evidence items present and correctly numbered
- [ ] RoE allow-list reviewed against scope sheet (no orphan targets)
- [ ] DPO has acknowledged in writing
- [ ] Data-handling protocol distributed and acknowledged by every team member
- [ ] No personal data has been transmitted via email
- [ ] Kickoff minutes signed within 5 working days

## 14. Completion criteria

This module is complete when items EV-01-001 through EV-01-008 exist, are signed, and the Senior Auditor has logged sign-off in [Templates/Module-Signoff-Register.md](Templates/Module-Signoff-Register.md).

## 15. Reporting outputs

- "Engagement Setup Pack" — bundled PDF of EV-01-001 to EV-01-008 — appended to final report appendix.

## 16. Retest procedures

N/A — this module is performed once per engagement. On any scope change, repeat Step 4 and Step 5 for the affected scope.

## 17. Regulatory implications

- **DPA s.30**: lawful basis for the auditor processing member data is **legitimate interest of the SACCO in audit and regulatory compliance** + **legal obligation** (audit/SASRA). Documented in engagement letter.
- **DPA s.42**: SACCO (controller) and auditor (processor) relationship documented in engagement letter (controller–processor clause).
- **CMCA 2018 s.14/16**: technical testing authorised in writing via RoE.
- **SASRA**: external systems audit aligns with SASRA expectations on independent assurance.

## 18. Data Protection considerations

| DPA principle | Application in this module |
|---------------|----------------------------|
| Lawfulness (s.30) | Engagement letter establishes legal basis |
| Purpose limitation (s.25) | Personal data used only for audit, no secondary use |
| Minimisation (s.25(d)) | ERL requests minimum necessary; pseudonymised where possible |
| Storage limitation (s.25(e)) | 30-day post-acceptance destruction (or per litigation hold) |
| Security (s.41/44) | Encrypted vault, NDA, access log |
| Integrity & confidentiality | Hashing, chain-of-custody (Module 7) |
| Accountability | Sign-offs, evidence register |

## 19. Security considerations

- Auditor laptops: full-disk encryption, EDR, screen lock, MFA.
- VPN-only connections to SACCO networks.
- No personal devices (BYOD) on engagement.

## 20. Audit trail requirements

Every action in this module is logged in [Templates/Module-Signoff-Register.md](Templates/Module-Signoff-Register.md) with date, actor, and evidence reference.

---

## Completeness Checklist

- [ ] All 8 evidence items collected
- [ ] All sign-offs obtained
- [ ] DPA processor clause confirmed in engagement letter
- [ ] RoE allow-list cross-checked with scope

## Missing-Information Checklist

- [ ] SACCO confirmed ODPC registration status
- [ ] SACCO provided current network diagram
- [ ] DPO appointed and contactable

## Validation Checklist

- [ ] Engagement Partner reviewed and signed
- [ ] DPO countersigned data-handling protocol

## Assumptions Register

| # | Assumption |
|---|------------|
| A-01-1 | SACCO will respond to ERL within agreed SLA |
| A-01-2 | RoE allow-list IPs are static |

## Open Risks

| # | Risk | Carried to |
|---|------|-----------|
| OR-01-1 | DPO not yet appointed | Module 2 finding |
| OR-01-2 | No asset register exists | Module 3 finding |

## Dependencies

- Module 0 Authority Register completed
- Templates Pack available

## Recommended Next Steps

Proceed to [02-Legal-Regulatory-Mapping.md](02-Legal-Regulatory-Mapping.md).
