# Module 6 — Disaster Recovery, Backup & Resilience

**Authority Anchor:** AUTH-ISO22301 (BCMS), AUTH-ISO27001 A.5.29–A.5.30 (ICT readiness for BC), A.8.13 (backup), A.8.14 (redundancy), AUTH-NIST-CSF (RC), AUTH-NIST-80034 (Contingency Planning), AUTH-NIST-80088 (sanitisation for media reuse), AUTH-SSR-2010 (BCP expectation), AUTH-DPA-2019 s.25(e)/s.44 (storage limitation, restoration of availability).

---

## 1. Purpose
Validate that the SACCO can **continue critical services and recover member data** within agreed RTO/RPO after disruption (hardware failure, ransomware, site loss, prolonged power loss), and that backup and offsite arrangements satisfy DPA storage-limitation and security obligations.

## 2. Scope
- BCP and DR plan documentation
- Business Impact Analysis (BIA) currency
- Backup architecture (3-2-1: 3 copies, 2 media, 1 offsite/offline)
- Backup operations (jobs, monitoring, encryption, testing)
- Restore tests (NAV DB, file shares, AD, mail)
- DR site / cloud DR
- Failover/failback procedures
- RTO / RPO measurement
- Ransomware-specific resilience (immutable / air-gapped backup)
- Critical third-party dependencies (telco, M-PESA aggregator, ISP)
- Crisis management & communications

## 3. Dependencies & Preconditions
- Module 3 backup governance baseline
- Module 5 NAV criticality
- Approval to perform a controlled restore test (RoE)

## 4. Inputs
- BCP, DR plan, BIA
- Backup policy & schedule
- Backup tool reports last 12 months (success/fail)
- Last DR test report
- Vendor contracts for DR site / colocation / cloud
- Ransomware response playbook (if any)

## 5. Roles
| Role | Responsibility |
|------|----------------|
| Senior Auditor | Owns module |
| ICT Manager | Operational counterpart |
| Backup Admin | Provides reports, performs restore |
| BCP Coordinator | Owns BCP documents |
| DPO | Reviews retention & secure-disposal aspects |

---

## 6. Test Catalogue

### 6.1 BCP / BIA

**T-DR-BCP-01 — BIA currency**
- **Procedure:** Review BIA. Verify all critical processes covered (member onboarding, deposits, withdrawals, loan disbursement, M-PESA settlement, payroll, SASRA reporting, mobile/USSD, customer service). Each has: RTO, RPO, MTPD, MBCO, dependencies, manual workaround.
- **Pass:** ≤ 12 months old, signed by Mgmt, includes financial impact estimates.
- **Fail:** No BIA, > 24 months old, no RTO/RPO.

**T-DR-BCP-02 — DR/BCP plan content**
- **Per AUTH-NIST-80034 / ISO 22301:** roles, activation criteria, escalation tree (with after-hours numbers), recovery procedures per system, communication plan (members, staff, regulators, media), suppliers, return-to-normal.
- **Fail:** Plan refers to people who left.

**T-DR-BCP-03 — Plan testing**
- **Procedure:** Inspect last 12 months of tests: tabletop, walkthrough, simulation, full failover. At least one tabletop and one technical restore per year.

### 6.2 Backup Architecture & Operations

**T-DR-BK-01 — 3-2-1 verification**
- **Procedure:** Document all backup copies of NAV DB, AD, file shares, mail, mobile-app config. Confirm 3 copies, 2 media types, 1 offsite *and* one immutable/air-gapped copy (defence against ransomware).
- **Fail:** All backups on the same NAS in the same server room.

**T-DR-BK-02 — Encryption**
- **Procedure:** Verify backups encrypted at rest (AES-256) and in transit (TLS); key management documented; keys not stored alongside backups.

**T-DR-BK-03 — Schedule & retention**
- **Procedure:** Verify schedules align to RPO; retention aligns to legal (POCAMLA 7 years for transactions; DPA storage limitation for personal data not needed beyond legal retention).
- **DPA touchpoint:** keeping member data forever in monthly archives breaches DPA s.25(e). Retention schedule should specify deletion of personal data from archives once legal retention expires.

**T-DR-BK-04 — Job monitoring**
- **Procedure:** Inspect last 90 days of backup job results. Quantify success rate by system. Investigate failures: alerted? root caused? remediated?

**T-DR-BK-05 — Offsite/offline storage**
- **Procedure:** Verify physical or cloud offsite. Physical: secure transport, locked safe, fire-rated, environmental controls, access log. Cloud: region (consider DPA cross-border §7.9 of Module 2), MFA on console, immutable bucket policies (object lock).

### 6.3 Restore Testing (live, controlled)

**T-DR-RST-01 — NAV DB restore**
- **Procedure (with DBA, off-hours, on isolated test server):**
 1. Pick a backup ≥ 7 days old.
 2. Restore to a non-production SQL instance.
 3. Mount in a test NAV Service Tier.
 4. Verify open: Trial Balance for a known prior date matches stored evidence.
 5. Time the entire restore (record vs RTO).
 6. Document any issues.
- **Pass:** Successful restore, integrity matches, time ≤ RTO.

**T-DR-RST-02 — File share restore**
- Restore a sample of 5 files of varying sizes; confirm content matches.

**T-DR-RST-03 — AD authoritative restore (tabletop only)**
- Avoid live test on production; require lab. Validate procedure documented, last tested, AD recycle bin enabled.

**T-DR-RST-04 — Mail restore**
- Restore a single test mailbox from a backup point in time; validate.

### 6.4 RTO / RPO Validation

**T-DR-RPO-01 — RPO**
- **Procedure:** From backup schedule, derive worst-case data loss window per system. Compare to documented RPO.
- **Fail:** NAV RPO claimed = 1h, but only nightly full + nightly diff exists → actual RPO ~24h.

**T-DR-RTO-01 — RTO**
- **Procedure:** Use timed restore from T-DR-RST-01 plus documented application start procedure to estimate end-to-end RTO. Compare to documented.

### 6.5 DR Site / Cloud DR

**T-DR-SITE-01 — DR site readiness**
- **Procedure:** Visit (or remote-inspect) DR site. Verify hardware capacity, network connectivity, time-sync, tested switch-over within last 12 months.
- **Cloud DR:** verify replication lag, runbook, secrets recovery, IAM separation, region fault-domain.

**T-DR-SITE-02 — Failover/Failback**
- **Procedure:** Inspect runbook. Tabletop walkthrough with ICT Manager.

### 6.6 Ransomware Resilience

**T-DR-RW-01**
- **Procedure:** Verify (a) immutable / air-gapped backup copy, (b) backup admin credentials separated from domain (separate identity), (c) MFA on backup console, (d) backup software hardened/patched, (e) playbook for ransomware incident, (f) clean-room restore capability, (g) tested in last 12 months.
- **Fail:** Backup admin = Domain Admin → ransomware operator can delete backups.

### 6.7 Critical Third-Party Resilience

**T-DR-3P-01**
- **Procedure:** For ISP, M-PESA aggregator, USSD provider, mobile banking vendor: inspect SLAs, contractual recovery commitments, alternative arrangements.

### 6.8 Crisis Communications

**T-DR-CC-01**
- **Procedure:** Inspect templates and channels for: member notice, staff notice, regulator notice (DPA s.43 to ODPC where applicable; SASRA where material), media holding statement.

---

## 7. Sampling
| Population | Method | Size |
|------------|--------|------|
| Backup days (success rate) | Last 90 days | 100% review |
| Restore tests | Last 12 months | All; perform 1 controlled |
| Files restored | Stratified | 5 |
| Backup tapes/disks at offsite | Random | 5 |

## 8. Decision points
- If no immutable backup → Critical (ransomware destruction risk).
- If restore test fails or exceeds RTO by >50% → High; recommend BIA refresh.

## 9. Risk considerations
- Restore test must be on isolated infrastructure to avoid corrupting production.
- Coordinate with finance to avoid disrupting month-end.

## 10. Evidence
| EV-ID | Item |
|-------|------|
| EV-06-001 | BCP, DR plan, BIA copies |
| EV-06-002 | Backup policy & schedule |
| EV-06-003 | Backup tool config screenshots |
| EV-06-004 | 90-day backup job report |
| EV-06-005 | Restore test results (T-DR-RST-01 …) |
| EV-06-006 | DR site visit report (with photos, no PII) |
| EV-06-007 | Vendor SLAs |
| EV-06-008 | Crisis communication templates |
| EV-06-009 | Ransomware playbook |

## 11. Sample outputs
- DR Assessment Memo with maturity rating per AUTH-NIST-CSF RC.

## 12. Common failure scenarios
1. Backups never restored — silent corruption discovered too late.
2. Backup admin = Domain Admin (single point of compromise).
3. Offsite tape rotation stopped during COVID and never resumed.
4. DR site has older firewall/NAV version; failover would require unscripted upgrade.
5. RPO documented as 1 hour, reality 24 hours.
6. Cloud backup region in another country with no DPA s.48–50 assessment.
7. Personal data retained in monthly archives indefinitely (DPA breach).

## 13. Validation
- Independent restore performed by Junior Auditor (with DBA escort).
- Senior Auditor reviews timing evidence.

## 14. Completion criteria
- All test IDs executed
- One controlled restore performed
- DR maturity scored

## 15. Reporting outputs
- DR/BCP memo + maturity heatmap.

## 16. Retest
- Re-perform restore after remediation; re-validate RTO/RPO.

## 17. Regulatory implications
- SASRA expects tested BCP; absence is supervisory issue.
- DPA s.44 explicitly requires "ability to restore the availability and access to personal data in a timely manner." Failure here is a direct DPA non-compliance.

## 18. Data Protection considerations
- Backups contain personal data: encryption, access control, retention limits, secure disposal (NIST 800-88).
- Cross-border cloud DR requires DPA s.48–50 assessment.

## 19. Security considerations
- Restore environment isolated; data destroyed after test (NIST 800-88).
- Avoid testing with production credentials.

## 20. Audit trail
- Restore test log signed by Auditor + DBA + ICT Manager.

---

## Completeness Checklist
- [ ] BCP/BIA reviewed
- [ ] Restore test performed
- [ ] RTO/RPO measured

## Missing-Information Checklist
- [ ] Cloud DR region documentation

## Validation Checklist
- [ ] Restore evidence independently witnessed

## Assumptions Register
| # | Assumption |
|---|------------|
| A-06-1 | DR site is operational |
| A-06-2 | Backup tool reports are accurate |

## Open Risks
| # | Risk |
|---|------|
| OR-06-1 | Ransomware destruction risk if no immutable backup |

## Dependencies
- DBA availability for restore
- Off-hours window

## Recommended Next Steps
Proceed to [07-Evidence-Working-Papers.md](07-Evidence-Working-Papers.md).
