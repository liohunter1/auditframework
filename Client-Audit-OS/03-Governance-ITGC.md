# Module 3 — Governance & IT General Controls (ITGC) Field Execution

**Authority Anchor:** AUTH-COBIT-2019 (EDM01–05, APO01/07/12/13, BAI06/10, DSS01/02/05/06, MEA01–03), AUTH-ISO27001 A.5 (Org), A.6 (People), A.7 (Physical), A.8 (Tech), AUTH-NIST-CSF (GV, ID, PR, DE), AUTH-NIST-80053 (AC, AU, CM, IA, IR, PE, PL, PS), AUTH-CIS-V8 1–18, AUTH-SSR-2010 ICT/Risk, AUTH-DPA-2019 s.41/44.

---

## 1. Purpose

Test the SACCO's **control environment**: governance, policies, segregation of duties, access management, change management, incident management, vulnerability management, logging, backups, vendor management. ITGC pervasively support every application control tested in Modules 4 and 5 — weak ITGC invalidate application-control reliance.

## 2. Scope

| Domain | COBIT | ISO 27001 | CIS v8 |
|--------|-------|-----------|--------|
| ICT governance & strategy | EDM01–05, APO02 | A.5.1, A.5.2 | — |
| Risk management | APO12 | A.6.1, A.5.7 | — |
| Policy framework | APO01 | A.5.1 | — |
| HR security | APO07 | A.6 | 14 |
| Asset & data classification | BAI09 | A.5.9–A.5.13 | 1, 2, 3 |
| Access management | DSS05.04 | A.5.15–A.5.18, A.8.2–A.8.5 | 5, 6 |
| Privileged access | DSS05.04 | A.8.2 | 5 |
| Change management | BAI06 | A.8.32 | 4 |
| Incident management | DSS02 | A.5.24–A.5.28 | 17 |
| Vulnerability management | DSS05.01 | A.8.8 | 7 |
| Logging & monitoring | DSS01.03 | A.8.15–A.8.17 | 8 |
| Backup management | DSS04.07 | A.8.13 | 11 |
| Job scheduling / operations | DSS01 | A.8.16 | — |
| Vendor / third-party | APO10 | A.5.19–A.5.23 | 15 |
| Physical & environmental | DSS01.04 | A.7 | — |
| Awareness & training | APO07.03 | A.6.3 | 14 |

## 3. Dependencies & Preconditions
- Modules 1–2 complete
- Policies received
- Interviews scheduled with: ICT Manager, Sysadmin, DBA, Network Admin, HR, Risk, Operations Manager, Internal Auditor, Board Audit Committee Chair (briefly)

## 4. Inputs
Asset register, organisation chart, policies (ICT, InfoSec, AUP, Access Control, Change Mgmt, Incident, BCP, Vendor Mgmt, HR), AD user dump, NAV user dump, firewall rule export, change tickets (last 12 months), incident tickets, training records, vendor contracts, board ICT minutes (last 12 months).

## 5. Roles
| Role | Responsibility |
|------|----------------|
| Senior Auditor | Owns module |
| Junior Auditor | Executes test scripts, collects evidence |
| ICT Manager | Primary counterpart |
| HR Manager | Joiner/mover/leaver evidence |

---

## 6. Control Test Scripts

> Each script is in this format:
> **CTRL-ID** | **What to ask** | **Documents to request** | **Test procedure** | **Pass criteria** | **Failure indicators** | **Severity** | **Finding wording skeleton**

### 6.1 ICT Governance & Policy

**CTRL-GOV-01 — Board ICT oversight**
- **Ask:** "How often does the Board (or ICT/Risk Committee) receive ICT/cyber updates? Who presents? What KPIs?"
- **Request:** Last 4 quarterly Board/ICT Committee minutes; ICT KPI report templates.
- **Procedure:** Verify (a) frequency ≥ quarterly, (b) attendance of relevant officers, (c) minutes capture decisions and action owners, (d) evidence of follow-up on prior actions.
- **Pass:** ≥4 substantive ICT discussions in last 12 months with closed-loop actions.
- **Fail:** No ICT items on Board agenda; or items present but no decisions/actions.
- **Severity:** Medium; **High** if a security incident in last 12 months and Board not informed.
- **Finding skeleton:** *Condition*: ICT/cyber matters were discussed in only X of the last 4 Board meetings, with no documented action follow-up. *Criteria*: AUTH-SSR-2010 ICT oversight; AUTH-COBIT EDM05; AUTH-ISO27001 A.5.1. *Cause*: absence of mandated ICT reporting cadence in Board charter. *Consequence*: cyber risk decisions made without Board oversight; potential SASRA finding. *Recommendation*: amend Board charter to require quarterly ICT/cyber report including risk register, incidents, KPIs.

**CTRL-GOV-02 — Policy framework**
- **Request:** All ICT/security policies with version, approval, last review date, next review date, owner.
- **Procedure:** Build a policy matrix; check (a) coverage (no gaps for AUP, Access, Change, Incident, BCP, DPA, Vendor, Cryptography, Logging, Mobile/Remote work, Physical), (b) Board/CEO approval, (c) review cycle ≤ 12 months, (d) communicated to staff (training register), (e) version control.
- **Pass:** ≥ 90% coverage, all approved, all reviewed in last 12 months.
- **Fail:** Missing policies; outdated (>24 months); no evidence of staff acknowledgement.
- **Severity:** Medium; coverage <70% → High.

**CTRL-GOV-03 — Risk register & ICT risk integration**
- **Request:** Enterprise risk register, ICT risk register.
- **Procedure:** Verify ICT risks are integrated, risk owners named, treatment plans, residual ratings, review dates.
- **Pass:** Live ICT risks with owners and treatment progress.
- **Fail:** Static document, no recent updates, no owners.

### 6.2 HR Security (Joiner / Mover / Leaver — JML)

**CTRL-HR-01 — Joiner**
- **Procedure:** Sample 10 staff hired in last 12 months. For each, verify: signed NDA, AUP acknowledgement, background/reference check, dated AD/NAV account creation tied to HR notification, role-based access (least privilege), induction training (including DPA awareness).
- **Pass:** All 10 have all evidence; account creation date ≤ start date.
- **Fail:** Account created before HR ticket; no NDA; access exceeds role.
- **Severity:** Medium; access exceeds role → High.

**CTRL-HR-02 — Leaver**
- **Procedure:** Sample 10 staff who left in last 12 months. Verify: HR notification ≤ last working day, AD account disabled same day, NAV account disabled same day, mailbox archived, VPN/MFA tokens revoked, physical access deactivated, asset return checklist signed.
- **Test:** Run AD query for accounts disabled vs. HR leavers list; cross-check NAV.
- **Pass:** 100% of leavers fully off-boarded ≤ 1 working day.
- **Fail:** Active accounts for ex-staff (immediate **High/Critical** depending on privilege).
- **Severity:** High; ex-privileged account active → Critical.

**CTRL-HR-03 — Mover**
- **Procedure:** Sample 5 internal transfers/promotions. Verify previous role's access removed; new role's access provisioned via formal request.
- **Failure:** Cumulative permissions ("permissions creep") — common SoD violation.

### 6.3 Access Management

**CTRL-AC-01 — Access provisioning**
- **Procedure:** Inspect access request workflow. Sample 15 access requests across NAV, AD, mobile banking admin, firewall. Confirm: business need, line manager approval, system owner approval, fulfillment ticket, completion notification.
- **Pass:** Documented approvals for all 15.
- **Fail:** Verbal/email-only requests; no system owner approval; auto-grant.

**CTRL-AC-02 — Periodic access review**
- **Procedure:** Inspect last user access reviews for NAV, AD, firewall. Verify: frequency ≥ quarterly for privileged, semi-annual for general; reviewer is system/business owner; outcomes implemented (revocations effected).
- **Pass:** Reviews complete in last cycle, deltas implemented within 30 days.
- **Fail:** No review; review done but no revocations; reviewer is the same as the requester.

**CTRL-AC-03 — Privileged access**
- **Procedure:** Pull all members of Domain Admins, Enterprise Admins, NAV SUPER, SQL `sysadmin` server role, firewall admin group. Compare against approved privileged-user list. Inspect MFA enforcement. Inspect privileged session logging (e.g., PAM, jump server). Inspect break-glass account procedure.
- **Pass:** Each privileged user has documented justification, MFA enforced, sessions logged, ≤ 5 Domain Admins, no shared accounts.
- **Fail:** Shared admin account; service accounts in Domain Admins; no MFA on admin RDP; SUPER held by ≥ 5 users in NAV.
- **Severity:** **High** for any failure; **Critical** if shared `sa` SQL account with weak password.

**CTRL-AC-04 — Authentication standards**
- **Procedure:** Inspect AD password policy (length, complexity, history, lockout); MFA coverage on email, VPN, mobile banking admin, NAV (where supported), cloud apps. Per AUTH-NIST-80063B / CIS 6.
- **Pass:** Min length ≥ 14 (or 12 with MFA), MFA on all external + privileged.
- **Fail:** ≤ 8 characters; no MFA on VPN; service accounts with non-expiring weak passwords.

**CTRL-AC-05 — Service accounts**
- **Procedure:** List service accounts; verify owner, purpose, password vaulting, rotation cadence, no interactive logon rights.
- **Failure:** Service account used by humans; password in plain config files.

### 6.4 Change Management

**CTRL-CM-01 — Change workflow**
- **Procedure:** Sample 15 changes (mix of NAV config, infrastructure, network, mobile app release). Verify: change request, risk/impact assessment, peer/CAB approval, test evidence, rollback plan, deployment evidence, post-implementation review, segregation between developer/approver/deployer.
- **Pass:** Each change has all 7 elements; SoD respected.
- **Fail:** Same person developed, approved, deployed; emergency changes used routinely; no test evidence.
- **Severity:** Medium; SoD violation in NAV → High.

**CTRL-CM-02 — Emergency changes**
- **Procedure:** Inspect emergency change log; verify retroactive approval ≤ 5 working days; ratio of emergency : standard changes (red flag if > 20%).

**CTRL-CM-03 — Patch management**
- **Procedure:** Inspect patching cadence for OS, NAV, SQL, firewall firmware, mobile banking app dependencies. Verify SLA: critical ≤ 14 days, high ≤ 30 days, others ≤ 90 days.
- **Cross-link:** Module 4 vulnerability scan results validate patching effectiveness.

### 6.5 Incident Management

**CTRL-IR-01 — Incident response capability**
- **Procedure:** Inspect IR plan (per AUTH-NIST-80061): preparation, detection, containment, eradication, recovery, lessons learned. Verify roles, contacts, escalation, comms templates (including ODPC notification per DPA s.43, member notification, SASRA notification if material).
- **Pass:** Plan exists, tested ≤ 12 months, contacts current, includes DPA breach notification path.
- **Fail:** No plan; plan exists but no test; no DPA notification path.

**CTRL-IR-02 — Incident register**
- **Procedure:** Inspect incident register last 24 months. For each: detection time, severity, containment time, root cause, remediation, lessons. Verify alignment with AML suspicious activity reporting where applicable.

**CTRL-IR-03 — Tabletop**
- **Procedure:** Run a 60-minute tabletop with IT + DPO + Ops. Scenario: ransomware encrypts file shares + NAV DB. Observe: detection, decision-making, comms, restore decision, ODPC notification timing, member comms.

### 6.6 Vulnerability Management

**CTRL-VM-01**
- **Procedure:** Inspect vulnerability scanning programme (tooling, frequency, scope), remediation SLAs, exception register. Cross-link with Module 4 actual scan output.
- **Failure:** No programme; scans only run for the audit; exceptions never reviewed.

### 6.7 Logging & Monitoring

**CTRL-LM-01 — Logging coverage**
- **Procedure:** Verify logs collected from: AD (security log), NAV (Change Log + application log), SQL (audit), firewall, VPN, mobile banking app, email security, EDR, USSD gateway. Check retention (≥ 12 months recommended; some events ≥ 7 years for AML).
- **Pass:** ≥ 90% coverage of critical sources, ≥ 12 months retention, integrity protection (write-once or SIEM).
- **Fail:** NAV Change Log disabled (very common — see Module 5 for NAV-specific test).

**CTRL-LM-02 — Monitoring & alerting**
- **Procedure:** Inspect SIEM/log review process, alert rules (privileged login outside hours, multiple failed logins, NAV SUPER usage, firewall rule changes). Verify alerts trigger response.

**CTRL-LM-03 — Time synchronisation**
- **Procedure:** Verify NTP source authoritative and configured on all systems (forensic evidence depends on this).

### 6.8 Backup Management (governance side)
Cross-reference Module 6 for technical testing.

**CTRL-BK-01**
- **Procedure:** Inspect backup policy, schedule, ownership, alerting on failure, tested restore cadence, offsite/offline copy (3-2-1).

### 6.9 Vendor / Third-Party Management

**CTRL-VM-V01**
- **Procedure:** Inventory vendors handling personal data or with system access (NAV partner, mobile app vendor, USSD aggregator, MSSP, ISP, cloud). For each: contract with DPA clause (Module 2), SLA, security questionnaire, right-to-audit clause, sub-processor disclosure, last assurance evidence (SOC 2 / ISO 27001 cert / pen test summary).
- **Failure:** Unrestricted vendor remote access; no DPA clause; no assurance.

### 6.10 Physical & Environmental

**CTRL-PH-01**
- **Procedure:** Inspect server room: access control (ideally biometric + log), CCTV, fire suppression (ideally clean-agent FM-200/Novec), UPS + generator, environmental monitoring (temp/humidity), separate power circuits, no water/coffee inside.
- **Pass:** Logged access, fire detection + suppression, UPS load tested, generator fuel SLA.
- **Fail:** Server in shared office, key under keyboard, no fire detection.

### 6.11 Awareness & Training

**CTRL-AW-01**
- **Procedure:** Inspect last 12 months training programme: security awareness (phishing, social eng., password, mobile), DPA awareness, role-specific (developers, sysadmins). Verify completion rates ≥ 95%; effectiveness test (phishing simulation) result trend.

---

## 7. Sampling guidance

| Population | Sample method | Default size |
|------------|---------------|--------------|
| Joiners/leavers/movers (low risk) | Random | 10/10/5 |
| Privileged actions (high risk) | 100% if population ≤ 50, else risk-based | — |
| Changes | Stratified (standard/emergency/major) | 15 |
| Access requests | Stratified by system | 15 |
| Vendors | Risk-based (data + access) | 5 critical |

## 8. Decision points
- Severe SoD failure in NAV → escalate to Module 5 deep-dive.
- Privileged shared account in production → immediate verbal escalation to CEO + written same-day memo.

## 9. Risk considerations
- AD user dumps contain personal data — handle per Module 7.
- Don't request live passwords; verify control existence by configuration screenshot.

## 10. Evidence collection (this module)
| EV-ID | Item |
|-------|------|
| EV-03-001 | Policy matrix + copies |
| EV-03-002 | Board/ICT minutes |
| EV-03-003 | Risk register |
| EV-03-004 | JML samples |
| EV-03-005 | AD user dump (anonymised where shared) |
| EV-03-006 | Privileged group membership exports |
| EV-03-007 | Access review evidence |
| EV-03-008 | Change samples |
| EV-03-009 | Incident register + tabletop minutes |
| EV-03-010 | Vulnerability programme docs |
| EV-03-011 | Logging coverage map |
| EV-03-012 | Backup policy + sample success/failure reports |
| EV-03-013 | Vendor register + sampled contracts |
| EV-03-014 | Server room walkthrough notes + photos (no personal data visible) |
| EV-03-015 | Training register + phishing sim results |

## 11. Sample outputs
- Control Test Workbook with one row per CTRL-ID
- Top-10 ITGC issues memo

## 12. Common failure scenarios
1. NAV Change Log not enabled.
2. Domain Admins includes service accounts and ex-IT staff.
3. Last access review = 18 months ago.
4. IR plan dated 2019, never tested.
5. Vendor contracts predate DPA 2019 (no DPA clause).
6. UPS battery never tested under load.
7. Phishing simulation: 35% click rate, no remedial training.
8. Patch backlog: 200+ critical CVEs > 30 days old (Module 4 confirms).

## 13. Validation checks
- Cross-check AD privileged group exports against named privileged-user list.
- Sample re-test 10% of "Pass" controls by independent re-execution.

## 14. Completion criteria
- Every CTRL-ID has Pass/Fail/Partial with evidence
- All "Fail" rows have a Finding ID

## 15. Reporting outputs
- Control Test Workbook
- Heatmap (ITGC domains)
- Memo for Module 8

## 16. Retest procedures
Re-execute the original test method after remediation; require new evidence dated post-remediation.

## 17. Regulatory implications
- ITGC weaknesses directly map to DPA s.41/44 (security safeguards) and SASRA ICT expectations.
- AML s.45 record-keeping requires reliable logs — failures here may also be AML findings.

## 18. Data Protection considerations
- AD dumps and HR samples contain personal data: pseudonymise for working papers; restrict to engagement-team-only access.

## 19. Security considerations
- Do not screenshot passwords. Do not export full member lists. Do not retain firewall configs unencrypted.

## 20. Audit trail
- Every test execution timestamped + signed by Junior Auditor; reviewed by Senior Auditor.

---

## Completeness Checklist
- [ ] 11 control domains tested
- [ ] All evidence items collected
- [ ] All findings logged

## Missing-Information Checklist
- [ ] Board minutes for full 12 months
- [ ] Service account inventory

## Validation Checklist
- [ ] Senior Auditor sign-off
- [ ] 10% re-test sample completed

## Assumptions Register
| # | Assumption |
|---|------------|
| A-03-1 | AD is the central identity store |
| A-03-2 | Single change-management tool |

## Open Risks
| # | Risk |
|---|------|
| OR-03-1 | Likely SoD violations in NAV (verify in Module 5) |

## Dependencies
- Module 1, 2 complete

## Recommended Next Steps
Proceed to [04-Technical-Testing.md](04-Technical-Testing.md).
