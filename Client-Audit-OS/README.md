# Client SACCO SYSTEMS AUDIT OPERATING SYSTEM (N-SAOS)

**Version:** 1.0
**Audience:** Regulated Kenyan SACCO (Client SACCO) — Internal Audit, External Consulting Auditors, ICT, Risk, Compliance, DPO
**Engagement Type:** Systems Audit covering Governance, ICT General Controls, Vulnerability Assessment, Penetration Testing, ERP/Core Banking (Microsoft Dynamics NAV 2017), Data Integrity, Database Security, Network Architecture, Disaster Recovery, Social Engineering, and Compliance.
**Regulatory Anchor:** SASRA Sacco Societies Regulations 2010 (as amended), Sacco Societies Act 2008, Kenya Data Protection Act (DPA) 2019 + ODPC Regulations 2021, CBK Guidance on Cybersecurity for the Banking Sector (used as best-practice reference for SACCOs handling deposits and digital channels).

---

## 1. Why this exists

A SACCO is custodian of member deposits, loan portfolios, and large volumes of personal data (national ID, KRA PIN, M-PESA numbers, payslips, next-of-kin records, biometric/photo, employer data). The combination of:

- **SASRA prudential and ICT supervisory expectations**
- **Kenya DPA 2019 obligations on lawful processing, security, retention, and breach notification (Sec. 25, 30, 41, 43)**
- **A Microsoft Dynamics NAV 2017 core that is end-of-mainstream-support**
- **Mobile, USSD, and third-party integration risk**

means a generic "checklist audit" will fail. N-SAOS is built so that a **junior auditor can execute a Big-4-grade systems audit safely, without inventing facts, without breaching the DPA, and with full traceability from finding → control → standard → regulation.**

---

## 2. Operating Principles (non-negotiable)

| # | Principle | Enforcement |
|---|-----------|-------------|
| 1 | **Research-first** | Every recommendation cites a control, standard, or regulation. See [00-Research-Summary.md](00-Research-Summary.md). |
| 2 | **No invention** | If a fact, regulatory clause, or tool capability is uncertain, it is flagged `[VERIFY]` and added to the Assumptions Register. |
| 3 | **Traceability** | Every test ID maps to: Source Requirement → Control → Evidence → Procedure → Risk → Validation. See [Appendices/Framework-Crosswalk.md](Appendices/Framework-Crosswalk.md). |
| 4 | **Beginner-safe** | Each procedure explains *why it matters, what success looks like, what failure looks like, and common mistakes.* |
| 5 | **DPA-by-design** | Every module has a mandatory `Data Protection Considerations` section. Personal data handled during the audit is itself in scope. |
| 6 | **Safe testing** | No destructive/unauthorised exploitation. Rules of Engagement (RoE) gate every technical action. |
| 7 | **Evidence chain-of-custody** | Numbered, hashed, access-controlled, redacted where personal data appears. |
| 8 | **Completeness validation** | Every artifact ends with a Completeness, Missing-Info, Validation, Assumptions, and Open-Risks block. |

---

## 3. Module Map

| # | Module | File | Output |
|---|--------|------|--------|
| 0 | Research Summary & Authority Register | [00-Research-Summary.md](00-Research-Summary.md) | Citations + framework register |
| 1 | Engagement Setup | [01-Engagement-Setup.md](01-Engagement-Setup.md) | Scope, RoE, evidence request, kickoff pack |
| 2 | Legal & Regulatory Mapping (DPA Engine) | [02-Legal-Regulatory-Mapping.md](02-Legal-Regulatory-Mapping.md) | Compliance matrix, evidence map, testing guide |
| 3 | Governance & ITGC Field Execution | [03-Governance-ITGC.md](03-Governance-ITGC.md) | Interview guides, control test scripts |
| 4 | Technical Testing (VA/PT/Mobile/Web/Net/DB/Email/SE) | [04-Technical-Testing.md](04-Technical-Testing.md) | Safe-test playbooks, severity matrix |
| 5 | ERP / NAV 2017 / Data Integrity | [05-ERP-NAV-Data-Integrity.md](05-ERP-NAV-Data-Integrity.md) | NAV walkthrough, reconciliation tests, fraud indicators |
| 6 | Disaster Recovery, Backup & Resilience | [06-DR-Backup-Resilience.md](06-DR-Backup-Resilience.md) | DR test plan, RTO/RPO validation |
| 7 | Evidence & Working Papers | [07-Evidence-Working-Papers.md](07-Evidence-Working-Papers.md) | Numbering, chain-of-custody, redaction rules |
| 8 | Reporting & Remediation | [08-Reporting-Remediation.md](08-Reporting-Remediation.md) | Executive, technical, risk register, action tracker |
| 9 | Retest & Closure | [09-Retest-Closure.md](09-Retest-Closure.md) | Retest scripts, closure sign-off |
| T | Templates Pack | [Templates/](Templates/) | RoE, request list, finding template, trackers |
| A | Framework Crosswalk | [Appendices/Framework-Crosswalk.md](Appendices/Framework-Crosswalk.md) | DPA ↔ ISO 27001 ↔ NIST CSF ↔ CIS ↔ COBIT ↔ SASRA |

---

## 4. Execution Flow (junior-auditor view)

```
[1. Engagement Setup]
        │  Signed RoE, scope, evidence request
        ▼
[2. Legal & Regulatory Mapping]   ──►  feeds DPA tests into every later module
        │
        ▼
[3. Governance & ITGC]   ──►  control environment baseline
        │
        ▼
[4. Technical Testing]   ──►  authorized, safe, evidence-based
        │
        ▼
[5. ERP/NAV + Data Integrity]   ──►  is the SACCO's data trustworthy?
        │
        ▼
[6. DR / Backup / Resilience]
        │
        ▼
[7. Evidence consolidated in Working Papers]
        │
        ▼
[8. Reporting & Remediation]   ──►  Board, Mgmt, Technical, Risk Register
        │
        ▼
[9. Retest & Closure]   ──►  signed closure memo
```

**Approval gates** between phases — no phase begins until the prior phase's Completeness Checklist is signed by the Engagement Lead.

---

## 5. Roles (RACI summary)

| Role | Responsibility |
|------|----------------|
| Engagement Partner / Lead Auditor | Approves scope, RoE, final report, risk acceptance escalations |
| Senior Auditor | Owns module execution, quality review, evidence sign-off |
| Junior Auditor | Executes procedures step-by-step using this OS |
| Technical Tester | Executes VA/PT under RoE; never freelances |
| SACCO CEO / Board Audit Committee | Approves engagement, receives final report |
| SACCO ICT Manager | Provides access, escorts testers, validates findings |
| SACCO DPO (or designated officer per DPA Sec. 24) | Approves any handling of personal data; co-signs DPIA where triggered |
| SACCO Risk / Compliance Officer | Owns remediation tracker post-engagement |

---

## 6. How to use this OS

1. Read [00-Research-Summary.md](00-Research-Summary.md) **first**. It establishes what is law, what is standard, and what is best practice. Do not skip.
2. Run modules 1 → 9 in order. Do not start a module until the prior module's *Completion Criteria* are met.
3. For every finding, populate the Finding Template in [Templates/](Templates/) — never improvise wording.
4. Every personal-data interaction during the audit is itself logged per [07-Evidence-Working-Papers.md](07-Evidence-Working-Papers.md).
5. End each engagement with the Closure Memo in [09-Retest-Closure.md](09-Retest-Closure.md).

---

## 7. Limitations & honest disclosures

- This OS is a **framework**, not a legal opinion. Where regulatory interpretation is required (e.g., specific ODPC enforcement actions, SASRA circulars issued after this version), the engagement team must verify current text directly with ODPC and SASRA. Items needing such verification are marked `[VERIFY]` throughout.
- NAV 2017 specifics are based on publicly documented Microsoft Dynamics NAV 2017 behaviour; SACCO-specific localisations (e.g., third-party loan modules, M-PESA connectors) must be re-validated on site.
- This OS does **not** authorise any testing. Authorisation is established only via a signed Rules of Engagement (Module 1).

---

**Next step for the junior auditor:** open [00-Research-Summary.md](00-Research-Summary.md).
