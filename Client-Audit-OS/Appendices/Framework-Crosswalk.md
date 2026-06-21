# Appendix — Framework Crosswalk

**Purpose:** A single reference that maps each control domain in the Client SACCO Audit OS to the requirements of the Kenyan regulatory regime and the international standards used to design our tests. Use it (a) to defend any finding against a specific authority, (b) to brief regulators (SASRA, ODPC) using their own language, and (c) to onboard new auditors quickly.

**How to read this:** Each row is one control domain. Cells cite the specific clauses/controls. Where a regulation does not address a topic, the cell shows `—`. Citations marked `[VERIFY]` should be re-checked against the latest published text before quoting in a Board report.

**Authority short-codes** (full register in [../00-Research-Summary.md](../00-Research-Summary.md)):
- DPA = Kenya Data Protection Act 2019
- ODPC = ODPC Regulations 2021 (General / Complaints / Registration)
- SASRA = Sacco Societies Act 2008 + SASRA (Deposit-Taking Sacco) Regulations 2010
- CMCA = Computer Misuse and Cybercrimes Act 2018
- POCAMLA = Proceeds of Crime and Anti-Money Laundering Act 2009
- ISO27001 = ISO/IEC 27001:2022 Annex A
- ISO27701 = ISO/IEC 27701:2019
- ISO22301 = ISO/IEC 22301:2019
- CSF = NIST CSF v2.0
- 800-53 = NIST SP 800-53 r5
- COBIT = COBIT 2019
- CIS = CIS Controls v8.1
- OWASP = ASVS / WSTG / MASVS / API Top 10
- MITRE = MITRE ATT&CK Enterprise & Mobile

---

## 1. Governance & accountability

| # | Domain | DPA / ODPC | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT | CIS v8 |
|---|--------|------------|-------|----------|----------|-------------|-------|--------|
| G1 | IT/Risk governance & Board oversight | s.24 (DPO oversight) | Risk-based supervision; Board IT/Risk Committee expectations `[VERIFY]` | A.5.1, A.5.2, A.5.3 | GV.OC, GV.RM, GV.OV | PM-1, PM-9 | EDM01, EDM02, APO01 | 14.1, 14.9 |
| G2 | Roles & responsibilities | s.24 | — | A.5.2 | GV.RR | PM-2 | APO01.02 | 14.1 |
| G3 | Policies & procedures lifecycle | s.31 (DPIA), s.41 (security) | — | A.5.1 | GV.PO | PM-1, PL-1 | APO01.04 | 14.4 |
| G4 | Risk management programme | s.31 | Risk-based capital & ICT risk | A.5.1, A.6.1 (clause 6) | GV.RM, ID.RA | PM-9, RA-1 | APO12 | 14.6 |
| G5 | Compliance & legal register | s.25 (legality) | SASRA reporting | A.5.31, A.5.34, A.5.36 | GV.OC | PM-8, CA-7 | MEA03 | — |

## 2. Personal data protection

| # | Domain | DPA / ODPC | SASRA | ISO27701 | ISO27001 | NIST CSF | NIST 800-53 | COBIT |
|---|--------|------------|-------|----------|----------|----------|-------------|-------|
| P1 | DPO designation | s.24, ODPC General Reg 4 `[VERIFY]` | — | 6.3 | A.5.1 | GV.RR | — | APO01 |
| P2 | Lawful basis & consent | s.25, s.30, s.32 (sensitive) | KYC under POCAMLA & SASRA | 7.2 | A.5.34 | GV.OC | — | — |
| P3 | Privacy notice & transparency | s.29 | — | 7.3.2 | A.5.34 | GV.OC | — | — |
| P4 | Data subject rights (access/rectify/erase/etc.) | s.26 | — | 7.3.3–7.3.10 | A.5.34 | GV.OC | — | — |
| P5 | Data minimisation, accuracy, retention | s.25 | — | 7.4 | A.5.33, A.5.34 | PR.DS | SI-12 | — |
| P6 | DPIA | s.31 | — | 7.2.5 | — | ID.RA | RA-8 | APO12 |
| P7 | Privacy by design / by default | s.41 | — | 7.4.1 | — | PR.DS | SA-8, PL-8 | — |
| P8 | Controller–processor obligations | s.42, ODPC Gen Reg `[VERIFY]` | — | 8.5 | A.5.19, A.5.20 | GV.SC | SR-3 | APO10 |
| P9 | Cross-border transfers | s.48–50 | — | 7.5 | A.5.34 | GV.OC | AC-21 | — |
| P10 | Personal-data breach notification | s.43 | — | 6.13 | A.5.24, A.5.25, A.5.26 | RS.CO | IR-6 | DSS02, DSS03 |
| P11 | Controller registration with ODPC | ODPC Registration Reg 2021 `[VERIFY]` | — | — | A.5.31 | GV.OC | — | — |
| P12 | Sensitive data handling | s.32, s.44 | — | 7.4.5 | A.5.12, A.8.10 | PR.DS | SC-28 | — |

## 3. Identity & access (IAM)

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT | CIS v8 |
|---|--------|-----|-------|----------|----------|-------------|-------|--------|
| I1 | Identity lifecycle (JML) | s.41 | Operational risk | A.5.16, A.5.17, A.5.18 | PR.AA | AC-2 | DSS05.04 | 5, 6 |
| I2 | Authentication & MFA | s.41 | — | A.5.17, A.8.2, A.8.5 | PR.AA-03 | IA-2, IA-5 | DSS05.04 | 6 |
| I3 | Privileged access | s.41 | — | A.8.2 | PR.AA-05 | AC-6, AC-17 | DSS05.04 | 6.7, 6.8 |
| I4 | Access reviews / recertification | s.41 | — | A.5.18 | PR.AA-05 | AC-2(3) | MEA03 | 5.4, 6.2 |
| I5 | Segregation of duties | — | Internal-control expectations | A.5.3 | PR.AA-05 | AC-5 | APO13, DSS06 | — |
| I6 | Service / shared accounts | s.41 | — | A.5.16 | PR.AA-05 | IA-2 | DSS05.04 | 5.5 |

## 4. Change & configuration management

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT | CIS v8 |
|---|--------|-----|-------|----------|----------|-------------|-------|--------|
| C1 | Change control & approvals | s.41 | — | A.8.32 | PR.IR-04 | CM-3, CM-4 | BAI06 | 4 |
| C2 | Secure configuration baselines | s.41 | — | A.8.9 | PR.PS | CM-2, CM-6 | BAI10 | 4, 5 |
| C3 | Patch & vulnerability mgmt | s.41 | — | A.8.8 | ID.RA-01, PR.PS-02 | RA-5, SI-2 | DSS05.02 | 7 |
| C4 | Software inventory | — | — | A.5.9 | ID.AM-02 | CM-8 | BAI09 | 2 |
| C5 | EOL / unsupported software | s.41 | Operational risk | A.8.8 | PR.PS-02 | SI-2 | BAI06 | 2.2 |

## 5. Operations security & monitoring

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT | CIS v8 |
|---|--------|-----|-------|----------|----------|-------------|-------|--------|
| O1 | Logging | s.41, s.44 | — | A.8.15 | DE.CM | AU-2, AU-3, AU-12 | DSS01.03 | 8 |
| O2 | Log protection | s.41 | — | A.8.16 | PR.DS-01 | AU-9 | DSS05.07 | 8.3 |
| O3 | Monitoring / detection (SIEM) | — | — | A.8.16 | DE.CM | SI-4 | DSS05.07 | 13 |
| O4 | Time synchronisation | — | — | A.8.17 | PR.PS | AU-8 | DSS01.05 | 8.4 |
| O5 | Malware defence | s.41 | — | A.8.7 | PR.PS-05 | SI-3 | DSS05.01 | 10 |

## 6. Incident response

| # | Domain | DPA | SASRA | CMCA | ISO27001 | NIST CSF | NIST 800-53 | NIST 800-61 | COBIT |
|---|--------|-----|-------|------|----------|----------|-------------|-------------|-------|
| IR1 | IR plan & playbooks | s.43 | Operational risk reporting | s.20 (reporting `[VERIFY]`) | A.5.24, A.5.26, A.5.27 | RS.MA | IR-1, IR-8 | full | DSS02, DSS03 |
| IR2 | IR testing | — | — | — | A.5.27 | RS.MA | IR-3 | full | — |
| IR3 | Personal-data breach notification (72h) | s.43 | — | — | A.5.26 | RS.CO | IR-6 | full | — |
| IR4 | Forensic readiness | s.41 | — | s.16 (preserve evidence) | A.5.28 | RS.AN | IR-4 | NIST 800-86 | — |
| IR5 | Lessons learned | — | — | — | A.5.27 | RS.MA-05 | IR-4(3) | full | — |

## 7. Backup, BCP & DR

| # | Domain | DPA | SASRA | ISO22301 | ISO27001 | NIST CSF | NIST 800-53 | COBIT |
|---|--------|-----|-------|----------|----------|----------|-------------|-------|
| B1 | BIA | — | Operational continuity | 8.2 | A.5.30 | GV.RM, ID.BE | CP-2 | DSS04 |
| B2 | BCP / DR plans | s.41, s.44 | Operational continuity expectations `[VERIFY]` | 8.4 | A.5.29, A.5.30 | RC.RP | CP-2, CP-7 | DSS04 |
| B3 | Backup integrity & isolation | s.41 | — | 8.4 | A.8.13 | PR.DS-11 | CP-9 | DSS04.07 |
| B4 | Restore testing | s.41 | — | 8.5 | A.8.13 | RC.RP-04 | CP-4 | DSS04.07 |
| B5 | RTO / RPO management | — | — | 8.2.2, 8.4 | A.5.30 | RC.RP-05 | CP-2 | DSS04.03 |

## 8. Network & infrastructure

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT | CIS v8 |
|---|--------|-----|-------|----------|----------|-------------|-------|--------|
| N1 | Network segmentation | s.41 | — | A.8.22 | PR.IR-01 | SC-7 | DSS05.02 | 12 |
| N2 | Firewall management | s.41 | — | A.8.20, A.8.21 | PR.IR-01 | SC-7 | DSS05.02 | 12.4 |
| N3 | Wireless | s.41 | — | A.8.20 | PR.IR | AC-18 | DSS05.02 | 12.6 |
| N4 | VPN & remote access | s.41 | — | A.6.7 | PR.AA-05 | AC-17 | DSS05.04 | 12.7 |
| N5 | Email security | s.41 | — | A.5.14 | PR.DS-02 | SC-7 | DSS05.01 | 9 |

## 9. Application & API security

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | OWASP | COBIT |
|---|--------|-----|-------|----------|----------|-------------|-------|-------|
| A1 | Secure development lifecycle | s.41 | — | A.8.25 | PR.PS | SA-3, SA-8 | ASVS | BAI03 |
| A2 | Web app security | s.41 | — | A.8.26 | PR.PS | SA-11 | OWASP Top 10, WSTG, ASVS | BAI03 |
| A3 | API security | s.41 | — | A.8.26 | PR.PS | SA-11 | OWASP API Top 10 | BAI03 |
| A4 | Mobile app security | s.41 | — | A.8.26 | PR.PS | SA-11 | MASVS, MASTG | BAI03 |
| A5 | Cryptography | s.41 | — | A.8.24 | PR.DS-01, PR.DS-02 | SC-12, SC-13, SC-28 | ASVS V6 | DSS05 |
| A6 | Secrets management | s.41 | — | A.8.24 | PR.AA-05 | IA-5 | ASVS V6 | DSS05 |

## 10. ERP / Microsoft Dynamics NAV 2017

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT |
|---|--------|-----|-------|----------|----------|-------------|-------|
| E1 | NAV permission sets / SoD | s.41 | Internal control over financial reporting | A.5.3, A.8.2 | PR.AA-05 | AC-5, AC-6 | DSS06 |
| E2 | NAV Change Log | s.41, s.44 | — | A.8.15 | DE.CM-09 | AU-2, AU-12 | DSS06 |
| E3 | Posting groups & series integrity | — | Financial integrity | A.8.32 | PR.IR-04 | CM-3 | DSS06 |
| E4 | Master-data controls (members, accounts) | s.25, s.41 | — | A.5.12, A.8.10 | PR.DS | SI-12 | DSS06 |
| E5 | Reconciliations (GL/Bank/M-PESA) | — | Financial integrity | A.8.32 | DE.AE | AU-6, SI-7 | DSS06 |
| E6 | Interest accrual configuration | — | Prudential | A.8.32 | DE.AE | SI-7 | DSS06 |
| E7 | Unsupported NAV 2017 (EOL) | s.41 | Operational risk | A.8.8 | PR.PS-02 | SI-2 | BAI06 |

## 11. Vendor & third-party

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT |
|---|--------|-----|-------|----------|----------|-------------|-------|
| V1 | Vendor risk assessment | s.42 | Outsourcing oversight `[VERIFY]` | A.5.19, A.5.20 | GV.SC | SR-3 | APO10 |
| V2 | DPA / processor contracts | s.42 | — | A.5.20 | GV.SC | SR-3 | APO10 |
| V3 | SOC 2 / ISO assurance review | — | — | A.5.22 | GV.SC | SR-6 | APO10 |
| V4 | Vendor offboarding | s.42 | — | A.5.20 | GV.SC | SR-12 | APO10 |

## 12. Physical & environmental

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | CIS v8 |
|---|--------|-----|-------|----------|----------|-------------|--------|
| Ph1 | Server-room access | s.41 | — | A.7.1, A.7.2, A.7.3 | PR.AA-06 | PE-2, PE-3 | — |
| Ph2 | Visitor management | s.41 | — | A.7.4 | PR.AA-06 | PE-7, PE-8 | — |
| Ph3 | Branch security | s.41 | — | A.7.1 | PR.AA-06 | PE-3 | — |
| Ph4 | Environmental controls | s.41 | — | A.7.5, A.7.8, A.7.11 | PR.IR-04 | PE-12, PE-13, PE-14 | — |
| Ph5 | Media handling & disposal | s.41, s.40 | — | A.7.10, A.7.14, A.8.10 | PR.DS-10 | MP-6 (NIST 800-88) | — |

## 13. People & awareness

| # | Domain | DPA | SASRA | ISO27001 | NIST CSF | NIST 800-53 | COBIT |
|---|--------|-----|-------|----------|----------|-------------|-------|
| H1 | Background screening | — | Fit-and-proper | A.6.1 | GV.RR | PS-3 | APO07 |
| H2 | NDA / confidentiality | s.41 | — | A.6.2 | GV.OC | PS-6 | APO07 |
| H3 | Onboarding / offboarding | s.41 | — | A.6.5 | PR.AA | PS-4, PS-5 | APO07 |
| H4 | Security awareness training | s.41 | — | A.6.3 | PR.AT | AT-2 | APO07 |
| H5 | Disciplinary process | — | — | A.6.4 | GV.OC | PS-8 | APO07 |

## 14. Anti-fraud & AML

| # | Domain | POCAMLA | SASRA | ISO27001 | NIST CSF | COBIT |
|---|--------|---------|-------|----------|----------|-------|
| AF1 | KYC / CDD | full Act | KYC expectations | A.5.1 | GV.OC | DSS06 |
| AF2 | Transaction monitoring | s.44 (CRA reporting) `[VERIFY]` | — | A.8.16 | DE.AE, DE.CM | DSS06 |
| AF3 | STR / suspicious-activity reporting | s.44 `[VERIFY]` | — | A.5.24 | RS.CO | DSS06 |
| AF4 | Whistleblowing | — | — | A.6.8 | GV.OC | APO07 |

## 15. Cybercrimes (CMCA)

| # | Domain | CMCA | DPA | ISO27001 | NIST CSF |
|---|--------|------|-----|----------|----------|
| Cy1 | Unauthorised access offences | s.14 `[VERIFY]` | s.41 | A.5.16 | PR.AA |
| Cy2 | Interception | s.16 `[VERIFY]` | s.41 | A.8.24 | PR.DS-02 |
| Cy3 | Reporting cyber incidents to KE-CIRT/National CSIRT (where applicable) | applicable provisions `[VERIFY]` | s.43 (personal data) | A.5.24 | RS.CO |
| Cy4 | Auditor authorisation for testing | s.14/16 statutory defence via written authorisation | — | — | — |

---

## How to use this crosswalk in a finding
1. Identify the control domain row (e.g., E2 — NAV Change Log).
2. Cite each authority cell that applies (e.g., DPA s.41 + s.44; ISO27001 A.8.15; NIST CSF DE.CM-09; NIST 800-53 AU-2/AU-12; COBIT DSS06).
3. Use the standard authority short-codes (AUTH-DPA-2019, AUTH-ISO27001, …) in the finding's *Criteria* section.

## Change log
| Version | Date | Author | Change |
|---------|------|--------|--------|
| 0.1 | `[]` | `[]` | Initial draft |

## `[VERIFY]` items to confirm before issuance
- Specific SASRA regulation clauses for IT, BCP, outsourcing, operational risk.
- Specific ODPC Regulation 2021 clauses (General / Complaints / Registration).
- Specific CMCA section numbering (s.14, s.16, reporting obligations).
- Specific POCAMLA reporting section numbering for STR / CRA.

These citations should be cross-checked against the Kenya Law Reports (kenyalaw.org) and ODPC publications before being quoted to regulators or in the Board report.
