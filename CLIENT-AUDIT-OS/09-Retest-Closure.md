# Module 9 — Retest & Closure

**Authority Anchor:** AUTH-COBIT MEA02, AUTH-ISO27001 9.2/10.1 (continual improvement, follow-up audit), AUTH-NIST-CSF (RC/IM), AUTH-DPA-2019 s.41/44.

---

## 1. Purpose
Independently verify that remediation actions are **implemented, effective, and durable**, and formally close the engagement with a signed closure memo and clean disposal of audit data.

## 2. Scope
- All findings recorded in [08-Reporting-Remediation.md](08-Reporting-Remediation.md) tracker
- Risk acceptances (re-validate that compensating controls are operating)
- Outstanding items (anything still open at closure becomes a hand-over to Internal Audit)

## 3. Inputs
- Remediation Tracker with management evidence-of-closure for each finding
- Re-extract of relevant configurations / data
- Updated diagrams / policies

## 4. Retest principles
1. Retest **the original test method**, not a paraphrase. If T-NAV-CFG-02 was used to identify the issue, the retest re-runs T-NAV-CFG-02.
2. Use **fresh evidence** dated post-remediation; do not accept screenshots dated before the fix.
3. **Independent re-execution** by an auditor not involved in the fix (segregation).
4. **Sample re-test** for population-based controls (e.g., re-pull JML sample of 10).
5. **Sustainability check** for high-risk fixes: revisit after 30–60 days to ensure the control is operating, not a one-off.
6. **Compensating controls**: where the original gap remains but a compensating control is in place, validate the compensating control end-to-end and document residual risk.

## 5. Retest workflow

```
For each Finding in Remediation Tracker (status = Awaiting Retest):
  1. Confirm management evidence-of-closure submitted (EV-09-NNN)
  2. Schedule retest with system owner
  3. Re-execute original test method
  4. Capture new evidence
  5. Decide: Pass / Pass-with-residual / Fail
  6. Update tracker
  7. If Fail: re-issue with revised target date; escalate if SLA breached
```

## 6. Retest evidence numbering
`EV-09-NNN` for each retest artifact, cross-referenced to original Finding ID.

## 7. Closure criteria

The engagement may be formally closed when:
- All Critical findings → Closed or formally Risk-Accepted by Board
- ≥ 90% of High findings → Closed or with approved revised plans
- All DPA gaps with regulatory exposure → Closed or active mitigation plan with DPO sign-off
- All evidence destroyed or retained per [07-Evidence-Working-Papers.md](07-Evidence-Working-Papers.md)
- Closure Memo signed (template below)

## 8. Closure Memo (template excerpt)

```
NAFASI SACCO Systems Audit 2026 — Engagement Closure Memo

1. Engagement scope (ref. EV-01-004)
2. Period of fieldwork
3. Findings summary at issuance:  Critical x · High y · Medium z · Low w · Info v
4. Status at closure:             Closed a · Risk-accepted b · Open c (handover)
5. Outstanding items handover to: Internal Audit / Risk Office
6. Personal-data destruction confirmation (ref. Destruction Memo)
7. Lessons learned
8. Signatures:
   - Engagement Partner
   - SACCO CEO
   - SACCO Audit Committee Chair
   - DPO
```

## 9. Lessons-learned review
Internal (engagement team) post-mortem — what worked, what didn't, OS improvements proposed. Feeds back into the next version of this OS.

## 10. Hand-over
Risk Officer / Internal Audit takes over the live tracker. Auditor remains available for clarification per engagement letter for an agreed period (typically 30 days).

## 11. DPA considerations at closure
- Confirm 30-day post-acceptance destruction of personal data per Module 1 Step 6.
- Issue Destruction Memo with evidence (provider deletion confirmation, key destruction confirmation, paper destruction certificate).
- DPO countersigns.

## 12. Common closure failures
1. Closure declared while Critical findings still open without Board risk-acceptance.
2. Personal data retained "in case it's useful next year" — DPA breach by auditor.
3. Retest performed by the same person who fixed the issue.
4. Evidence not refreshed — closure based on original (pre-fix) evidence.
5. Compensating controls accepted without testing.

## 13. Validation
- Engagement Partner reviews 100% of Critical/High closures.
- Sample 10% of Medium closures.

## 14. Reporting outputs
- **Closure Report** (5–10 pages) summarising remediation outcomes + lessons.
- Updated risk heatmap "before vs after".
- Final Remediation Tracker snapshot.

## 15. Retest of risk acceptances
Risk acceptances expire on the review date set at acceptance (typically 6–12 months). Auditor flags them for re-evaluation in the next engagement.

## 16. Continual improvement
Findings that recur across years are escalated as systemic governance issues — root cause beyond the original control.

## 17. Audit trail
Closure Memo + Destruction Memo + Final Tracker filed in `06-Reporting/Closure/`.

---

## Completeness Checklist
- [ ] Every finding has a closure decision
- [ ] Destruction Memo issued
- [ ] Closure Memo signed by all required parties

## Missing-Information Checklist
- [ ] Management evidence-of-closure for any open items

## Validation Checklist
- [ ] Independent retest performed
- [ ] Engagement Partner sign-off

## Assumptions Register
| # | Assumption |
|---|------------|
| A-09-1 | Management cooperates with retest scheduling |

## Open Risks
| # | Risk |
|---|------|
| OR-09-1 | Risk-accepted items still expose SACCO until next review |

## Dependencies
- Module 8 tracker

## Recommended Next Steps
- Schedule next-cycle engagement (typically annual)
- Internal Audit owns ongoing tracker
