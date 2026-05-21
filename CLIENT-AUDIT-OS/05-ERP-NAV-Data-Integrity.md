# Module 5 — ERP / Microsoft Dynamics NAV 2017 / Data Integrity Engine

**Authority Anchor:** AUTH-COBIT (DSS06 process control), AUTH-ISO27001 A.8.32 (change), A.8.34 (audit testing), A.8.15 (logging), AUTH-NIST-80053 SI/AU/AC families, AUTH-DPA-2019 s.25/41/44, AUTH-PEN-2010 (record-keeping), FACT-NAV-EOL, FACT-NAV-CHANGELOG, FACT-NAV-PERMSETS.

> **Baseline open risk (carried from Module 0):** NAV 2017 is past Microsoft extended support (FACT-NAV-EOL). This is recorded as a standing High finding in [08-Reporting-Remediation.md](08-Reporting-Remediation.md) regardless of further results.

---

## 1. Purpose
Determine whether the SACCO's core financial data is **accurate, complete, authorised, reconciled, and trustworthy** in NAV 2017, and whether NAV controls (configuration, access, audit log) provide sufficient assurance for SASRA reporting and member statements.

## 2. Scope
- NAV 2017 environment (RoleTailored Client, Service Tier, SQL backend)
- Loan, deposit, fees, interest, GL modules
- Master data (members, products, GL accounts, users, permission sets)
- Interfaces (M-PESA, USSD, mobile banking, payroll/check-off, SASRA reporting, CRB, ATM/card switch if any)
- Change Log
- Reconciliations (sub-ledger ↔ GL; NAV ↔ M-PESA; NAV ↔ payroll; NAV ↔ CRB)

## 3. Dependencies & Preconditions
- Module 1 scope confirms NAV access (read-only audit user with broad read permissions)
- Module 3 ITGC findings on change/access feed in
- DBA assigns a read-only SQL user for analytics on a **point-in-time backup restored to a separate analytics instance** (do not run analytics on production)
- Pseudonymised member identifiers preferred where statistical analytics is sufficient

## 4. Inputs
- NAV company list, version, build, last cumulative update
- Permission Set list and User-Permission-Set assignments (export from `Page 9802`/`9803` or SQL views)
- Change Log setup (`Page 405`) and recent entries
- Loan products configuration
- Posting groups (Customer, Vendor, Bank, GL)
- Number Series setup
- Approval workflow setup
- General Journal Templates and Batches
- Last 12 months: GL trial balance, sub-ledger aging, interest accrual reports, M-PESA reconciliation, suspense accounts
- Interface logs

## 5. Roles
| Role | Responsibility |
|------|----------------|
| Senior Auditor (data) | Owns analytics, reconciliations |
| ICT NAV Admin | Provides access, runs queries on auditor's behalf where direct access not feasible |
| Finance Manager | Validates business interpretation |
| Internal Audit | Witness on access reviews |

---

## 6. Test Catalogue

### 6.1 Configuration Integrity

**T-NAV-CFG-01 — Version & support**
- **Procedure:** Capture exact NAV version (Help → About) and SQL version. Cross-check against Microsoft Lifecycle (FACT-NAV-EOL). Record CU level.
- **Pass:** Supported version. **Fail:** End-of-support → standing High finding; mitigations expected (compensating controls, isolation).
- **Evidence:** screenshots, vendor support contract.

**T-NAV-CFG-02 — Change Log enabled**
- **Procedure:** Open `Page 405 — Change Log Setup`. Verify: Change Log Activated = Yes; tables logged include: User, Permission Set, User Permission Set, Customer (Member) master, Loan tables, GL Account, Bank Account, Posting Setup, Currency, Number Series, Job Queue, Approval. Verify retention.
- **Pass:** Activated, all critical tables logged for Insert/Modify/Delete with field-level granularity for sensitive fields.
- **Fail:** Disabled (very common) or only User table logged.
- **Severity:** **High** (compromises every other audit trust).

**T-NAV-CFG-03 — Posting setups**
- **Procedure:** Inspect `Customer Posting Group`, `Bank Account Posting Group`, `GL Posting Setup`, `VAT Posting Setup`. Verify GL accounts are correct, no posting to suspense as default, no test accounts in production posting groups.
- **Sample:** all posting groups.
- **Failure:** Customer Posting Group "DEFAULT" points to a clearing account, not the receivables control account.

**T-NAV-CFG-04 — Number series & no-gap rules**
- **Procedure:** Inspect `Page 456 — Number Series`. For all financial document types (Sales, Cash Receipt, Journal, Loan disbursement) verify Manual=No, Default Nos.=Yes, Allow Gaps in Nos.=No (where supported), per-company.

**T-NAV-CFG-05 — Approval workflows**
- **Procedure:** Inspect `Approval Workflows` (BAI06). Verify approval thresholds for: journal posting, loan disbursement, fee waiver, master data change.
- **Pass:** Thresholds aligned to delegation of authority; no auto-approve for high values.

### 6.2 Loan Product & Interest Calculation

**T-NAV-LN-01 — Loan product setup**
- **Procedure:** Inspect each loan product: interest method (reducing/flat), interest rate, term limits, fees, penalty rate, accrual basis (Actual/360, 30/360), GL accounts.
- **Pass:** Matches Board-approved product paper; all parameters mapped to GL.

**T-NAV-LN-02 — Interest calculation accuracy**
- **Procedure:** Independently re-compute interest for a stratified sample (n=25) across products, terms, statuses (current, in arrears). Compare with NAV computation.
- **Tolerance:** 0.01 KES per record; >0 systematically → High.
- **Tooling:** export schedule via NAV report; recalc in Excel/Python with documented formula; log workbook as evidence.

**T-NAV-LN-03 — Penalty/fee calculation**
- Same approach as T-NAV-LN-02 for penalty accruals and fees.

**T-NAV-LN-04 — Accrual posting completeness**
- **Procedure:** Confirm month-end interest accrual job ran; tie accrual journal to GL movement; reconcile to loan sub-ledger.

### 6.3 Master Data Quality

**T-NAV-MD-01 — Member completeness**
- **Procedure:** Run query: count of members with missing National ID, KRA PIN, MSISDN, address, next-of-kin, signature on file. Compare to KYC policy.
- **Threshold:** >2% incomplete → Medium; >5% → High.

**T-NAV-MD-02 — Duplicate detection**
- **Procedure:** Detect duplicates by: National ID exact, MSISDN exact, name + DOB fuzzy. Report counts and sample 10 for confirmation by SACCO.

**T-NAV-MD-03 — Orphan records**
- **Procedure:** Loans with no active member; transactions with no member; member with no posting group; GL transactions with no source document.

**T-NAV-MD-04 — Sensitive field protection**
- **Procedure:** Verify whether National ID and MSISDN are masked on standard pages for non-privileged users. Verify Change Log captures changes.

### 6.4 User Access & Segregation of Duties

**T-NAV-AC-01 — SUPER assignment**
- **Procedure:** Pull `User Permission Set` (`Page 9803`); list all users with SUPER. Compare to approved list (≤3 named admins typical).
- **Failure:** Finance/Operations users with SUPER → **Critical**.

**T-NAV-AC-02 — Disabled / orphaned accounts**
- **Procedure:** Cross-reference NAV users with HR active list and AD. Identify ex-staff still active.

**T-NAV-AC-03 — SoD matrix**
- **Procedure:** Build SoD matrix: Maker vs Approver vs Cashier; vendor master vs payment; GL journal entry vs posting; loan booking vs disbursement; member master change vs transaction posting. Test in NAV by listing users holding conflicting Permission Sets.
- **Sample:** all users; auto-detect conflicts.
- **Failure example:** A teller who can both create a loan and approve disbursement → **Critical**.

**T-NAV-AC-04 — Generic / shared accounts**
- **Procedure:** Identify accounts named `admin`, `nav`, `support`, `temp`. None should exist in production.

**T-NAV-AC-05 — Service accounts**
- **Procedure:** NAV Service Tier service accounts: dedicated, least privilege on SQL (db_owner not granted to NST account except where strictly required), password vaulted.

### 6.5 Audit Trail Review

**T-NAV-AT-01 — Sample Change Log entries**
- **Procedure:** Sample 30 Change Log entries across master data changes; trace each to a change/approval ticket. Look for after-hours master changes by non-authorised users.

**T-NAV-AT-02 — Posted journals tampering check**
- NAV does not allow direct edit of posted entries; verify no use of unsupported scripts/tools that alter posted entries by querying SQL directly (`G_L Entry`, `Cust_ Ledger Entry` history vs export). Look for evidence of direct DML against ledger tables in SQL audit logs.
- **Critical** if found.

### 6.6 Reconciliations

**T-NAV-REC-01 — Sub-ledger to GL**
- For Customer (Member), Bank, Loan, Interest accrual: at month-end of each of last 6 months, sum sub-ledger to GL control account; differences explained.

**T-NAV-REC-02 — NAV ↔ M-PESA / Bank**
- Reconcile daily M-PESA paybill statement to NAV Cash Receipts. Investigate timing differences; suspense items aged > 7 days.

**T-NAV-REC-03 — NAV ↔ Payroll/Check-off**
- For 3 sample payrolls, tie employer remittance schedule to NAV postings; identify unallocated.

**T-NAV-REC-04 — NAV ↔ CRB submission**
- Tie CRB submission file totals (count, exposure) to NAV loan portfolio at submission date.

**T-NAV-REC-05 — Suspense / clearing accounts**
- List balances of all suspense/clearing accounts across last 12 month-ends. Aging > 30 days = red flag; > 90 days = High.

### 6.7 Transaction Completeness & Cut-off

**T-NAV-TC-01 — Sequence test**
- For document number series, identify gaps and duplicates.

**T-NAV-TC-02 — Backdated entries**
- Identify entries posted with `Posting Date` < `Document Date` - threshold, or posted in a closed period; verify approval.

**T-NAV-TC-03 — Year-end cut-off**
- Sample transactions around year-end; validate correct period.

### 6.8 Fraud Indicators (analytical)

| Indicator | Procedure |
|-----------|-----------|
| Multiple payments to same MSISDN under different members | SQL group-by MSISDN, count distinct member |
| Loan disbursement followed by member master MSISDN change within 24h | join loan + member change log |
| Round-amount journals to suspense by single user, after hours | filter posted journals on amount % 1000 = 0, time, user |
| Fee waivers concentrated on a small set of members | group by member, fee type |
| Members with unusually high deposit→withdrawal velocity (potential AML) | velocity analytics |
| User logged in and posted on staff leave dates | join user activity to HR leave register |
| Rapid creation–modification–use of GL accounts | timeline analytics on GL master change log |

**Each indicator → triage list, not a finding by itself.** Escalate suspicious cases to Internal Audit / Forensics; do not accuse. Apply DPA-respecting evidence handling.

### 6.9 Interface Completeness & Integrity

**T-NAV-IF-01** For each interface, sample 5 days; verify counts and totals at source = at NAV; investigate failed-record queue size, age, and resolution.

---

## 7. Sampling guidance
| Population | Method | Default size |
|------------|--------|--------------|
| Loan accounts (interest recalculation) | Stratified by product/status | 25 |
| Master data records | Stratified | 30 |
| Posted journals (random) | MUS or random | 30 |
| Reconciliations | Last 6 month-ends | 6 |
| Interface days | Stratified (peak/quiet) | 5 per interface |

## 8. Decision points
- Interest miscalculation systematic → halt sample, expand to population, escalate to Finance Manager + CEO.
- Posted-entry tampering evidence → preserve evidence (forensic copy of SQL transaction log), notify CEO + Engagement Partner immediately.

## 9. Risk considerations
- Heavy queries on production NAV/SQL can cause slowdowns. Use restored backup on analytics instance.
- Member data exfiltration risk: keep all data on the engagement vault, not auditor laptops; use pseudonymised IDs.

## 10. Evidence
| EV-ID | Item |
|-------|------|
| EV-05-001 | NAV version + lifecycle screenshot |
| EV-05-002 | Change Log Setup export |
| EV-05-003 | Permission Set + User exports |
| EV-05-004 | Loan product setup screenshots |
| EV-05-005 | Interest recomputation workbook |
| EV-05-006 | Master data quality reports |
| EV-05-007 | SoD matrix |
| EV-05-008 | Reconciliations workbook |
| EV-05-009 | Suspense aging |
| EV-05-010 | Fraud indicator triage list |
| EV-05-011 | Interface completeness workbook |

## 11. Sample outputs
- "ERP & Data Integrity Pack" with summary heatmap by domain (configuration, access, calculation, reconciliation, fraud)

## 12. Common failure scenarios
1. Change Log disabled → no audit trail.
2. SUPER granted to ≥10 users including non-IT.
3. Interest method mismatch between Board-approved product paper and NAV setup.
4. Suspense account with KES millions aged > 1 year.
5. Direct SQL edits performed by partner support without change ticket.
6. Same user creates and approves loans up to KES 5M.
7. Cash receipt posted to a closed period without approval workflow.

## 13. Validation checks
- Independent re-execution of analytics on a fresh data extract.
- Finance Manager confirms business interpretation of every High/Critical.

## 14. Completion criteria
- All test IDs executed; all reconciliations attempted; fraud indicator list triaged.

## 15. Reporting outputs
- Module 5 memo + workbook → feeds Module 8.

## 16. Retest procedures
Re-extract data after remediation; re-run the same analytics; require management's root-cause and corrective configuration evidence.

## 17. Regulatory implications
- Master-data and reconciliation failures undermine SASRA financial returns.
- Suspected fraud may trigger reporting under POCAMLA.
- Audit trail failures are DPA s.41/44 issues (security safeguards).

## 18. Data Protection considerations
- Never email member-level data. Pseudonymise. Delete extracts within 30 days of report acceptance per Module 1 Step 6.

## 19. Security considerations
- Analytics environment must be isolated, encrypted, access-logged, and destroyed at end of engagement.

## 20. Audit trail
- Every SQL query timestamped + signed; query log retained as evidence.

---

## Completeness Checklist
- [ ] All 6 sub-domains tested
- [ ] All evidence collected
- [ ] Workbooks signed by Senior Auditor and Finance Manager (for business interpretation)

## Missing-Information Checklist
- [ ] Board-approved product papers (for interest validation)
- [ ] M-PESA paybill statements

## Validation Checklist
- [ ] Reconciliations tie to financial statements
- [ ] No accusations of fraud — only triaged indicators

## Assumptions Register
| # | Assumption |
|---|------------|
| A-05-1 | NAV 2017 customisation is documented |
| A-05-2 | Analytics instance is point-in-time copy |

## Open Risks
| # | Risk |
|---|------|
| OR-05-1 | NAV 2017 EOL — standing High |
| OR-05-2 | If Change Log off, prior period evidence is gone |

## Dependencies
- Module 3 access review

## Recommended Next Steps
Proceed to [06-DR-Backup-Resilience.md](06-DR-Backup-Resilience.md).
