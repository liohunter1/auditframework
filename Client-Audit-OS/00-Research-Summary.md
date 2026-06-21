# 00 — Research Summary & Authority Register

**Purpose:** Establish the legal, regulatory, and standards baseline for the entire engagement so that no later artifact can hallucinate authority. Every Module references this file by ID (e.g., `AUTH-DPA-25`, `AUTH-ISO-A.5.15`).

**Rule:** If an authority is not registered here with a reference, it cannot be cited in a finding. Add it here first.

---

## 1. Kenyan Statutes & Regulations (Primary Authority)

| ID | Instrument | Key Sections Used in This OS | Notes / `[VERIFY]` |
|----|------------|------------------------------|--------------------|
| AUTH-DPA-2019 | **Kenya Data Protection Act, 2019** (Act No. 24 of 2019) | s.25 (principles), s.26 (rights of data subjects), s.28 (consent), s.29 (collection), s.30 (lawful processing), s.31 (sensitive data), s.37 (commercial use), s.40 (registration of controllers/processors), s.41 (DPIA), s.42 (data protection by design), s.43 (notification of breach), s.44 (security safeguards), s.48–50 (cross-border transfer), s.63 (penalties up to KES 5M or 1% of annual turnover) | Confirm any amendments post-2024 |
| AUTH-DPA-GR-2021 | **Data Protection (General) Regulations, 2021** | reg. on consent, DSAR handling, 72-hour breach notification standard | `[VERIFY]` exact reg. numbers against current ODPC publication |
| AUTH-DPA-CP-2021 | **Data Protection (Complaints Handling and Enforcement) Regulations, 2021** | ODPC complaint and enforcement procedure | |
| AUTH-DPA-RG-2021 | **Data Protection (Registration of Controllers & Processors) Regulations, 2021** | Threshold for mandatory registration; SACCOs above the threshold must register | Annual turnover/data subject thresholds — verify current figures with ODPC |
| AUTH-SSA-2008 | **Sacco Societies Act, 2008** | Licensing of deposit-taking SACCOs; SASRA mandate | |
| AUTH-SSR-2010 | **Sacco Societies (Deposit-Taking SACCO Business) Regulations, 2010** (and amendments) | ICT systems, internal control, risk management, business continuity expectations for DT-SACCOs | `[VERIFY]` latest amendment year |
| AUTH-SSNW-2020 | **SASRA Specified Non-Withdrawable Deposit-Taking SACCO Regulations, 2020** | Non-WDT SACCOs supervision | Applies if SACCO operates digital channels but is not WDT-licensed |
| AUTH-CBK-CYBER-2017 | **CBK Guidance Note on Cybersecurity (2017)** for the banking sector | Used as **best-practice reference** for digital channel SACCOs (not directly binding on SACCOs but sector benchmark) | Treat as benchmark, not law, for SACCOs |
| AUTH-COFA-2003 | **Computer Misuse and Cybercrimes Act, 2018** (Act No. 5 of 2018) | s.14 unauthorised access, s.16 interference — governs penetration testing authorisation | All testing requires explicit written authorisation to avoid offence |
| AUTH-KICA-1998 | **Kenya Information and Communications Act, 1998** (and Consumer Protection Regs.) | Mobile/USSD channel obligations | |
| AUTH-PEN-2010 | **Proceeds of Crime and Anti-Money Laundering Act, 2009** | Transaction monitoring, KYC, record-keeping (links to NAV master data audit) | |

---

## 2. International Standards & Frameworks

| ID | Standard | Use in this OS |
|----|----------|----------------|
| AUTH-ISO27001 | **ISO/IEC 27001:2022** Annex A controls (A.5–A.8: 93 controls) | Baseline ISMS control mapping |
| AUTH-ISO27002 | **ISO/IEC 27002:2022** | Implementation guidance for Annex A |
| AUTH-ISO27701 | **ISO/IEC 27701:2019** PIMS extension | Privacy management mapping to DPA |
| AUTH-ISO22301 | **ISO 22301:2019** Business Continuity | BCP/DR module |
| AUTH-NIST-CSF | **NIST Cybersecurity Framework v2.0 (2024)** Functions: Govern, Identify, Protect, Detect, Respond, Recover | Strategic mapping |
| AUTH-NIST-80053 | **NIST SP 800-53 Rev. 5** | Detailed control reference (AC, AU, CM, CP, IA, IR, RA, SC, SI families) |
| AUTH-NIST-80061 | **NIST SP 800-61 Rev. 2** Computer Security Incident Handling Guide | Incident response review |
| AUTH-NIST-80088 | **NIST SP 800-88 Rev. 1** Media Sanitization | Secure disposal evidence |
| AUTH-NIST-80115 | **NIST SP 800-115** Technical Guide to Information Security Testing | Penetration test methodology |
| AUTH-CIS-V8 | **CIS Critical Security Controls v8.1** | Operational control benchmark |
| AUTH-CIS-BENCH | **CIS Benchmarks** (Windows Server, SQL Server, network devices) | Configuration baselines |
| AUTH-COBIT-2019 | **COBIT 2019** governance objectives (EDM, APO, BAI, DSS, MEA) | Governance & ITGC |
| AUTH-OWASP-ASVS | **OWASP ASVS v4.0.3** | Web/mobile application security verification |
| AUTH-OWASP-WSTG | **OWASP Web Security Testing Guide v4.2** | Web testing procedure |
| AUTH-OWASP-MASVS | **OWASP MASVS v2.x** & **MASTG** | Mobile banking app testing |
| AUTH-OWASP-API | **OWASP API Security Top 10 (2023)** | API/USSD/integration testing |
| AUTH-MITRE-ATTCK | **MITRE ATT&CK Enterprise v14+** | Adversary technique mapping |
| AUTH-PCI-DSS-4 | **PCI DSS v4.0** | Reference only if SACCO processes payment card data (e.g., debit card issuance) `[VERIFY scope]` |
| AUTH-FFIEC-CAT | **FFIEC Cybersecurity Assessment Tool** | Maturity benchmarking (financial sector) |

---

## 3. Microsoft Dynamics NAV 2017 — Documented Facts Used

| ID | Fact | Source / Validation |
|----|------|---------------------|
| FACT-NAV-EOL | Microsoft Dynamics NAV 2017 mainstream support ended 14 Jan 2020; extended support ended 11 Jan 2022 (per Microsoft Lifecycle policy) | Microsoft Lifecycle — `[VERIFY at engagement time]` |
| FACT-NAV-DB | NAV 2017 uses Microsoft SQL Server as backend (typically SQL Server 2014/2016) | NAV 2017 system requirements |
| FACT-NAV-PERMSETS | NAV uses Permission Sets assigned to Users; SUPER permission set grants full access | NAV documentation |
| FACT-NAV-CHANGELOG | NAV "Change Log" feature must be explicitly enabled per table/field for audit trail | NAV documentation |
| FACT-NAV-RTC | NAV 2017 client is RoleTailored Client (RTC) over service tier | NAV documentation |

> **Implication:** running an end-of-support core banking platform is itself a finding under DPA s.44 (security safeguards) and ISO 27001 A.8.8 (vulnerability management). This is recorded as a baseline open risk in [08-Reporting-Remediation.md](08-Reporting-Remediation.md).

---

## 4. Risk-Rating Authority

This OS uses a 5×5 likelihood × impact heatmap aligned to:

- **ISO 31000:2018** risk management principles
- **NIST SP 800-30 Rev. 1** risk assessment methodology
- **CVSS v3.1** for technical vulnerability severity (with a **business-context overlay** per Module 4)

| Rating | Score | Action |
|--------|-------|--------|
| Critical | 20–25 | Immediate (≤ 7 days), Board notification |
| High | 12–16 | ≤ 30 days, Mgmt + Audit Committee |
| Medium | 6–10 | ≤ 90 days, Mgmt |
| Low | 3–5 | ≤ 180 days, ICT Mgmt |
| Informational | 1–2 | Track only |

---

## 5. Personal Data Categories Recognised in this Engagement

Used by every later module's "Personal Data Touched?" check.

| Category | Examples in Client SACCO context | DPA Treatment |
|----------|----------------------------------|---------------|
| Identification | National ID, Passport, KRA PIN, photo | Personal data (DPA s.2) |
| Financial | Member account balances, loan history, M-PESA numbers, payslips | Personal data; high confidentiality |
| Sensitive personal data | Health (insurance claims), biometric (fingerprint logins), beliefs (rare) | DPA s.31 — heightened safeguards |
| Employment | Employer name, payslip, employer code (check-off) | Personal data |
| Next-of-kin / beneficiaries | Names, contacts, IDs | Personal data — collected with consent |
| Behavioural | Login logs, device IDs, USSD session logs | Personal data |
| Children's data | Junior member accounts | DPA s.33 — parental consent |

---

## 6. Out-of-Scope by Default (must be added explicitly to scope)

- Forensic investigation of a specific suspected fraud (separate engagement)
- Litigation support
- Code review of NAV source (requires Microsoft partner / source access)
- Red-team / adversary simulation (requires separate Board-level RoE)
- Physical penetration of branches (requires separate authorisation)

---

## 7. Completeness Checklist for this Module

- [ ] All cited Kenyan statutes verified against current ODPC / Kenya Law publication
- [ ] SASRA latest circulars reviewed and added to register `[VERIFY]`
- [ ] NAV 2017 lifecycle status re-confirmed at engagement date
- [ ] Standards versions reflect what the SACCO claims to follow
- [ ] Personal data categories validated with SACCO DPO

## 8. Assumptions Register

| # | Assumption | Validation method |
|---|------------|-------------------|
| A-00-1 | Client SACCO is a deposit-taking SACCO licensed by SASRA | Request licence certificate in Module 1 |
| A-00-2 | Client SACCO is registered as a Data Controller with ODPC | Request ODPC registration certificate in Module 1 |
| A-00-3 | NAV 2017 is unmodified beyond standard SACCO localisation | Confirm with ICT in Module 5 walkthrough |
| A-00-4 | M-PESA/USSD integrations exist via Safaricom Daraja or aggregator | Confirm in Module 1 system inventory |

## 9. Open Risks Carried Forward

| # | Risk | Carried to |
|---|------|-----------|
| OR-00-1 | NAV 2017 is past Microsoft extended support — unpatched core banking | Module 5, Module 8 baseline finding |
| OR-00-2 | Possible non-registration with ODPC | Module 2 |

## 10. Dependencies

- Engagement letter signed (Module 1)
- DPO appointed by SACCO (DPA s.24) — if absent, this is a Module 2 finding

## 11. Recommended Next Steps

Proceed to [01-Engagement-Setup.md](01-Engagement-Setup.md).
