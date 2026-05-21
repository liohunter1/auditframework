# Scope Confirmation (Template)

**Engagement:** Client SACCO Systems Audit `[Year]`
**Reference:** EV-01-004
**Version:** `[v1.0]`
**Date:** `[YYYY-MM-DD]`

---

## 1. In-scope systems / domains

| # | System / Domain | Owner | Notes |
|---|-----------------|-------|-------|
| 1 | Microsoft Dynamics NAV 2017 (Production company `CLIENT-LIVE`) | ICT / Finance | Past Microsoft EOL — standing High |
| 2 | SQL Server backend for NAV | DBA |  |
| 3 | Mobile banking application (Android + iOS) | ICT / Channels |  |
| 4 | USSD service `[shortcode]` | ICT / Channels | M-PESA integration in scope |
| 5 | M-PESA / paybill integration | Finance / ICT |  |
| 6 | Internet banking (if applicable) | ICT |  |
| 7 | Windows Active Directory + endpoints | ICT |  |
| 8 | Email (Microsoft 365 / Exchange) | ICT |  |
| 9 | Perimeter firewall(s), VPN, branch routers | Network |  |
| 10 | Backup & DR systems | ICT |  |
| 11 | Branch network (`[N]` branches) | Operations | Physical sample: `[list]` |
| 12 | Governance, policies, procedures | Risk / Compliance |  |
| 13 | DPA compliance posture | DPO |  |
| 14 | BCP / DR programme | Risk / ICT |  |
| 15 | Third-party providers in critical path | Procurement | Per Module 3 vendor register |

## 2. Out-of-scope (with rationale)

| # | Item | Reason |
|---|------|--------|
| 1 | Source-code review of NAV (vendor-owned) | Not licensed; configuration review only |
| 2 | Third-party SaaS internal architecture | Reliance on SOC 2 / ISO certs |
| 3 | Personal devices (BYOD) deep inspection | Not authorised by data subjects |
| 4 | Forensic investigation of suspected fraud | Separate engagement |
| 5 | Financial statement audit | Separate engagement |

## 3. Assumptions

| # | Assumption |
|---|------------|
| A-1 | SACCO will provide timely access to systems, evidence, personnel |
| A-2 | Test environment for NAV restore is available |
| A-3 | Authorisations under RoE will be executed before technical testing |

## 4. Constraints

| # | Constraint |
|---|------------|
| C-1 | No testing during month-end posting (`[dates]`) |
| C-2 | Production write actions strictly prohibited |
| C-3 | Personal data minimisation enforced |

## 5. Sample sizes
- ITGC samples: per Module 3 (e.g., access requests n=25, changes n=25, JML n=10)
- NAV transactions: per Module 5 (e.g., loans n=25, journals n=20)

## 6. Branches selected for sample
| Branch | Rationale |
|--------|-----------|
|  |  |

## 7. Sign-off

**SACCO CEO:** _______________________ Date: ___________
**SACCO ICT Manager:** _______________________ Date: ___________
**SACCO Risk/Compliance:** _______________________ Date: ___________
**Auditor Engagement Partner:** _______________________ Date: ___________
