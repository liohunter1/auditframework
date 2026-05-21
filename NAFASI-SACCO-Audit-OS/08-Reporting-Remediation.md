# Module 8 — Reporting & Remediation

**Authority Anchor:** AUTH-COBIT MEA02 (monitor & evaluate the system of internal control), AUTH-ISO27001 9.2/9.3, AUTH-NIST-CSF (RS), AUTH-DPA-2019 s.43 (where breach surfaced), SASRA reporting expectations.

---

## 1. Purpose
Convert validated findings into **decision-ready** outputs for the Board, Management, ICT, DPO, and SASRA, and operationalise remediation with ownership, timelines, evidence-of-closure, and tracking.

## 2. Deliverables (final pack)

| # | Deliverable | Audience | Length |
|---|-------------|----------|--------|
| 1 | **Executive Summary (Board)** | Board, CEO | 4–8 pages |
| 2 | **Management Report** | EXCO + Heads of Function | 25–60 pages |
| 3 | **Technical Annex** | ICT, DBA, Network, App Owner | 50–150 pages |
| 4 | **Risk Register** (heatmap + table) | Risk Officer | Workbook |
| 5 | **Compliance Mapping (DPA + SASRA)** | DPO, Compliance | Workbook |
| 6 | **Remediation Roadmap** | Mgmt + Owners | Workbook + Gantt |
| 7 | **Evidence Index** | Audit firm internal + on-request | Workbook |
| 8 | **Executive Presentation** | Board / EXCO | 15–25 slides |

## 3. Finding wording standard (CCCCRROD)

Every finding must contain: **C**ondition, **C**riteria, **C**ause, **C**onsequence, **R**ecommendation, **R**isk rating, **O**wner, target **D**ate (and: Evidence references; Retest method).

Use [Templates/Finding-Template.md](Templates/Finding-Template.md).

### 3.1 Sample finding (worked example)

> **F-NAV-005 — NAV Change Log not enabled for member master data**
> **Severity:** High (Score 14 — Likelihood 4 × Impact 3.5 with data-sensitivity overlay)
> **Affected systems:** Microsoft Dynamics NAV 2017 (Production company `NAFASI-LIVE`)
> **Condition:** Inspection of NAV Change Log Setup (`Page 405`) on 14-May-2026 (EV-05-002) showed Change Log Activated = `Yes` but the "Customer" (Member) and "Loan" tables were not configured for logging (Insert/Modify/Delete columns blank). 30 sample changes to MSISDN and account flags performed during the test window did not appear in the Change Log report.
> **Criteria:** AUTH-DPA-2019 s.41/44 (security & integrity safeguards); AUTH-ISO27001 A.8.15 (logging); AUTH-COBIT DSS01.03 / DSS06; AUTH-NIST-80053 AU-2/AU-3; SACCO Information Security Policy v3.1 §7.2.
> **Cause:** Change Log was enabled at NAV go-live but per-table coverage was never extended after Member and Loan modules were customised.
> **Consequence:** Unauthorised or fraudulent modifications to member master data (e.g., MSISDN swap before mobile transfer) cannot be detected forensically. The SACCO cannot meet DPA s.41 evidence-of-integrity expectations and may be unable to investigate suspected fraud or DSAR disputes. Increases SASRA supervisory risk.
> **Evidence:** EV-05-002, EV-05-003, EV-05-010
> **Recommendation:**
> 1. Extend Change Log Setup to log Insert/Modify/Delete on tables: `18 Customer`, `21 Cust. Ledger Entry` (where supported), Loan tables, `2000000120 User`, `2000000005 Permission Set`, `2000000054 User Permission Set`, `15 G/L Account`, `270 Bank Account`, `308 No. Series`, posting setups.
> 2. Enable field-level logging for sensitive fields (MSISDN, National ID, account status, posting group).
> 3. Configure 24-month online retention; archive older logs with hash-chained integrity to immutable storage.
> 4. Add a daily SIEM alert for changes by SUPER users outside business hours.
> 5. Update Change Management procedure to require a Change-Log impact check for any new table.
> **Owner:** ICT Manager (with NAV Partner support)
> **Target date:** 30 days (High SLA)
> **Retest method:** re-run the original test (modify 10 sample fields under audit witness; verify entries in Change Log report); confirm SIEM alerts firing.

## 4. Risk register & heatmap

5×5 likelihood × impact heatmap. Each finding plotted with a unique ID. Use [Templates/Risk-Register.md](Templates/Risk-Register.md).

Categories used:
- **Cyber/Technical** (from Module 4)
- **ITGC** (Module 3)
- **ERP/Data Integrity** (Module 5)
- **Compliance/Privacy** (Module 2)
- **Resilience/BCP** (Module 6)
- **Governance** (Module 3)

Heatmap rendered as a 5×5 matrix with finding IDs in cells. Mermaid example:

```mermaid
quadrantChart
    title Risk Heatmap (illustrative; actual generated from register)
    x-axis Low Likelihood --> High Likelihood
    y-axis Low Impact --> High Impact
    quadrant-1 Critical
    quadrant-2 High
    quadrant-3 Medium
    quadrant-4 Low
```

## 5. Executive summary structure

1. Engagement context & scope (1 paragraph)
2. Approach & limitations (1 paragraph + scope-limitation table if any)
3. Overall opinion / maturity rating (NIST CSF tier or 1–5 maturity)
4. Top risks (top 5–7, one line each)
5. Heatmap
6. Compliance posture snapshot (DPA + SASRA + ISO 27001 by domain)
7. Strategic recommendations (3–5 themes)
8. Next steps & timeline

## 6. Management report structure

1. Executive summary (2–4 pages from §5)
2. Engagement detail (scope, RoE, methodology)
3. Findings by module (Modules 2–6) with full CCCCRROD wording
4. Compliance mapping summary
5. Remediation roadmap (consolidated)
6. Appendices index

## 7. Technical annex
Per-finding technical detail: redacted screenshots, request/response samples, configuration excerpts, query outputs, with EV-IDs.

## 8. Remediation engine

### 8.1 Severity → SLA mapping (already defined in Module 0)
| Severity | SLA | Approval |
|----------|-----|----------|
| Critical | ≤ 7 days | CEO + Board notification |
| High | ≤ 30 days | CEO |
| Medium | ≤ 90 days | EXCO |
| Low | ≤ 180 days | ICT Manager |

### 8.2 Prioritisation rules
1. **Critical** → fix or compensating control within SLA; if neither possible, formal risk acceptance signed by Board.
2. **Quick wins** (<8 hours effort, ≥ Medium severity) → first 2 weeks.
3. **Strategic** (architecture/replacement, e.g., NAV upgrade) → multi-quarter programme with Board sponsorship.
4. **Bundled** fixes → group findings by owner & system to reduce change-management overhead.

### 8.3 Action tracker (use [Templates/Remediation-Tracker.md](Templates/Remediation-Tracker.md))
Fields: Finding ID, Severity, Owner, Action, Compensating control (if any), Target Date, Revised Date, Status (Not Started / In Progress / Awaiting Retest / Closed / Risk Accepted), Evidence of Closure (EV-IDs), Retest result.

### 8.4 Risk acceptance
If management chooses not to remediate within SLA, capture in Risk Acceptance Memo with: rationale, residual-risk rating, compensating controls, review date, Board approval. No silent acceptance.

## 9. Cross-stakeholder sign-off
- **Management response** within 10 working days of draft report.
- **Closing meeting** to confirm responses and timelines.
- **Final report** issued within 5 working days post-closing meeting.
- Distribution list signed in Communications Log.

## 10. Regulator-facing reporting
- DPA s.43 breach notification (if a breach was identified during audit) — assist DPO in 72-hour notification to ODPC where applicable.
- SASRA: management determines whether findings rise to material disclosure obligations.

## 11. Quality assurance gate (Engagement Partner)
- [ ] Every finding has all CCCCRROD elements
- [ ] Every recommendation is specific, owned, dated, measurable
- [ ] No raw personal data in any deliverable
- [ ] Every claim cites an EV-ID
- [ ] Severity ratings consistent with model
- [ ] Executive summary readable in 10 minutes by a non-technical Board member

## 12. Common report failures
1. Vague recommendations ("strengthen access controls").
2. Missing owner / date.
3. Severity not justified by evidence.
4. Personal data screenshots in appendix.
5. Findings copy-pasted from prior engagements without re-validation.
6. Heatmap shown without underlying register.

## 13. Sample documents
See:
- [Templates/Finding-Template.md](Templates/Finding-Template.md)
- [Templates/Risk-Register.md](Templates/Risk-Register.md)
- [Templates/Remediation-Tracker.md](Templates/Remediation-Tracker.md)
- [Templates/Executive-Summary-Skeleton.md](Templates/Executive-Summary-Skeleton.md)
- [Templates/Management-Response-Template.md](Templates/Management-Response-Template.md)

## 14. Completion criteria
- All deliverables (1–8 in §2) produced and signed off.
- Management response captured for every finding.
- Remediation tracker initialised and handed to Risk Officer.

## 15. Retest reference
See [09-Retest-Closure.md](09-Retest-Closure.md).

## 16. DPA considerations
- Final report itself is a record subject to confidentiality. Distribution controlled.
- Where the audit identified a personal-data breach previously unknown to SACCO, the SACCO (controller) has DPA s.43 obligations triggered by knowledge — auditor advises immediately, doesn't wait for report issuance.

## 17. Audit trail
- Draft, comments, responses, final all versioned and stored in vault.

---

## Completeness Checklist
- [ ] All 8 deliverables produced
- [ ] CCCCRROD applied to every finding
- [ ] Heatmap matches register

## Missing-Information Checklist
- [ ] Management responses received

## Validation Checklist
- [ ] Engagement Partner QA pass
- [ ] DPO review of compliance section

## Assumptions Register
| # | Assumption |
|---|------------|
| A-08-1 | Management will respond within 10 working days |

## Open Risks
| # | Risk |
|---|------|
| OR-08-1 | Risk acceptance without Board sign-off |

## Dependencies
- Modules 2–6 evidence

## Recommended Next Steps
Hand over to [09-Retest-Closure.md](09-Retest-Closure.md).
