# Evidence Request List (Master)

> Tagged **MUST** (blocker if missing), **SHOULD** (significant scope limitation if missing), **NICE** (helpful but not blocking).
> Personal data must be **pseudonymised** before transfer wherever feasible.

---

## A. Governance & Organisation
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-A-01 | MUST | Organisation chart (current) | HR |
| ER-A-02 | MUST | IT / Security org chart | ICT |
| ER-A-03 | MUST | Board & ICT/Risk Committee charters | Company Sec |
| ER-A-04 | MUST | Last 12 months ICT/Risk Committee minutes | Company Sec |
| ER-A-05 | MUST | Strategic plan & ICT strategy | CEO/ICT |
| ER-A-06 | MUST | Risk register (enterprise & ICT) | Risk |
| ER-A-07 | SHOULD | Board pack samples | Company Sec |

## B. Policies & Procedures
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-B-01 | MUST | Information Security Policy | ICT/Risk |
| ER-B-02 | MUST | Acceptable Use Policy | HR/ICT |
| ER-B-03 | MUST | Access Control / Identity Mgmt Policy | ICT |
| ER-B-04 | MUST | Change Management Policy & Procedure | ICT |
| ER-B-05 | MUST | Incident Response Plan | ICT/Risk |
| ER-B-06 | MUST | Backup & Recovery Policy | ICT |
| ER-B-07 | MUST | Business Continuity & DR Plan | Risk |
| ER-B-08 | MUST | Data Protection Policy | DPO |
| ER-B-09 | MUST | Data Retention & Disposal Schedule | DPO |
| ER-B-10 | MUST | Vendor Management Policy | Procurement |
| ER-B-11 | MUST | Patch & Vulnerability Management Procedure | ICT |
| ER-B-12 | MUST | Logging & Monitoring Standard | ICT |
| ER-B-13 | SHOULD | Cryptography Standard | ICT |
| ER-B-14 | SHOULD | Secure Development / Configuration Standards | ICT |
| ER-B-15 | MUST | HR JML Procedure (Joiner/Mover/Leaver) | HR/ICT |
| ER-B-16 | MUST | Physical Security Policy | Admin |

## C. Compliance & Privacy (DPA)
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-C-01 | MUST | ODPC controller registration certificate | DPO |
| ER-C-02 | MUST | DPO appointment letter & qualifications | DPO |
| ER-C-03 | MUST | Privacy Notice (member-facing) | DPO |
| ER-C-04 | MUST | Records of Processing Activities (ROPA) | DPO |
| ER-C-05 | MUST | Consent capture mechanisms (samples) | DPO/ICT |
| ER-C-06 | MUST | Data subject rights register & samples | DPO |
| ER-C-07 | MUST | DPIAs performed | DPO |
| ER-C-08 | MUST | Cross-border transfer assessments | DPO |
| ER-C-09 | MUST | Breach register (since DPA effective date) | DPO |
| ER-C-10 | MUST | Data Processing Agreements with all processors | DPO/Legal |
| ER-C-11 | SHOULD | Privacy training records | HR/DPO |

## D. Identity & Access
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-D-01 | MUST | AD user export (active) — pseudonymised | ICT |
| ER-D-02 | MUST | Privileged accounts list (incl. service accts) | ICT |
| ER-D-03 | MUST | NAV user list with roles/permission sets | ICT/NAV |
| ER-D-04 | MUST | SQL Server logins & roles | DBA |
| ER-D-05 | MUST | Joiner sample (n=10, last 12 months) | HR |
| ER-D-06 | MUST | Mover sample (n=10) | HR |
| ER-D-07 | MUST | Leaver sample (n=10) | HR |
| ER-D-08 | MUST | Last access recertification report | ICT |
| ER-D-09 | MUST | MFA enforcement evidence (admin & remote) | ICT |
| ER-D-10 | SHOULD | Password policy export (GPO/AD) | ICT |

## E. Change & Vulnerability
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-E-01 | MUST | Change tickets sample (n=25, last 6 months) | ICT |
| ER-E-02 | MUST | Emergency change log | ICT |
| ER-E-03 | MUST | Patch status report (servers + endpoints) | ICT |
| ER-E-04 | SHOULD | Last vulnerability scan report | ICT |
| ER-E-05 | MUST | NAV release/customisation log | NAV partner |

## F. Incident & Logging
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-F-01 | MUST | Incident register (12 months) | ICT |
| ER-F-02 | MUST | Last IR test / tabletop report | Risk |
| ER-F-03 | MUST | SIEM/log architecture diagram | ICT |
| ER-F-04 | MUST | Sample of NAV/AD/firewall logs (read-only export) | ICT |

## G. Backup & DR
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-G-01 | MUST | Backup schedule & retention | ICT |
| ER-G-02 | MUST | Last 90 days backup job reports | ICT |
| ER-G-03 | MUST | Last DR / restore test report | ICT/Risk |
| ER-G-04 | MUST | BIA document (current) | Risk |
| ER-G-05 | MUST | RTO/RPO catalogue | Risk |

## H. Network & Infrastructure
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-H-01 | MUST | Network architecture diagram (current) | Network |
| ER-H-02 | MUST | Firewall rule export | Network |
| ER-H-03 | MUST | VPN config & user list | Network |
| ER-H-04 | MUST | Wireless config (SSIDs, segmentation) | Network |
| ER-H-05 | SHOULD | NIPS/IDS configuration | Network |

## I. NAV / ERP
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-I-01 | MUST | NAV version, build, license info | NAV partner |
| ER-I-02 | MUST | NAV Permission Sets export | NAV |
| ER-I-03 | MUST | Change Log Setup screenshot + sample report | NAV |
| ER-I-04 | MUST | Posting setups (general, customer, vendor, bank) | Finance |
| ER-I-05 | MUST | No. Series setup | Finance |
| ER-I-06 | MUST | Loan portfolio extract (pseudonymised) | Finance |
| ER-I-07 | MUST | Interest accrual configuration | Finance |
| ER-I-08 | MUST | Bank reconciliation samples (n=3 months) | Finance |
| ER-I-09 | MUST | Trial balance & period-close evidence | Finance |
| ER-I-10 | SHOULD | NAV-to-mobile/USSD interface specifications | ICT |

## J. Mobile / USSD / Channels
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-J-01 | MUST | Mobile app build (test) + API documentation | ICT |
| ER-J-02 | MUST | USSD menu flow & test environment | ICT |
| ER-J-03 | MUST | M-PESA integration credentials (sandbox) | ICT/Finance |
| ER-J-04 | SHOULD | Last app penetration test report | ICT |

## K. Vendor & Third Parties
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-K-01 | MUST | Vendor register (critical service providers) | Procurement |
| ER-K-02 | MUST | Contracts with security clauses (sample n=10) | Legal |
| ER-K-03 | MUST | Latest SOC 2 / ISO 27001 reports for cloud providers | Procurement |

## L. HR & Awareness
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-L-01 | MUST | Background check policy | HR |
| ER-L-02 | MUST | Confidentiality / NDA template | HR |
| ER-L-03 | MUST | Security awareness training records | HR/ICT |
| ER-L-04 | SHOULD | Phishing simulation history | ICT |

## M. Physical
| ID | Tag | Item | Owner |
|----|-----|------|-------|
| ER-M-01 | MUST | Server room access log (sample) | Admin |
| ER-M-02 | MUST | CCTV retention schedule | Admin |
| ER-M-03 | SHOULD | Visitor register (sample) | Admin |

---

## Submission instructions
- Upload via SACCO-provided secure portal or auditor SFTP.
- Personal data: pseudonymise before transfer (member numbers hashed; names → initials).
- File naming: `[ER-ID]_[short-name]_[YYYY-MM-DD].ext`.
- Each item logged in [Evidence-Request-Tracker.md](Evidence-Request-Tracker.md).
