# Module 4 — Technical Testing (VA, PT, Mobile, Web, Network, Database, Email, Social Engineering)

**Authority Anchor:** AUTH-NIST-80115 (technical testing methodology), AUTH-OWASP-WSTG, AUTH-OWASP-MASVS/MASTG, AUTH-OWASP-API, AUTH-OWASP-ASVS, AUTH-CIS-V8, AUTH-CIS-BENCH, AUTH-MITRE-ATTCK, AUTH-DPA-2019 s.44 (security safeguards), AUTH-COFA-2003 (testing must be authorised).

> **HARD GATE:** No procedure in this module may be executed without (a) signed RoE (Module 1, EV-01-003), (b) named tester listed in RoE, (c) authorised source IP, (d) authorised test window, (e) DPO acknowledgement that testing may incidentally observe personal data.

---

## 1. Purpose
Identify technical vulnerabilities and configuration weaknesses across the SACCO's external surface, internal network, NAV/SQL stack, mobile banking app, USSD, email, endpoints, and human factor — **safely**, with traceable evidence, validated severities, and zero unauthorised exploitation.

## 2. Scope (sub-modules)
4.1 External assessment · 4.2 Internal assessment · 4.3 Web application (member portal/admin) · 4.4 Mobile banking app · 4.5 USSD/API · 4.6 Network & infrastructure · 4.7 Database (SQL Server hosting NAV) · 4.8 Email & user awareness · 4.9 Social engineering · 4.10 Configuration review (Windows, firewall, switches, Wi-Fi)

## 3. Dependencies & Preconditions
- Module 1 RoE signed and current
- Module 3 vulnerability programme inputs
- Asset inventory & scope sheet

## 4. Universal safe-testing rules (apply to all sub-modules)

| # | Rule |
|---|------|
| 1 | **Read-only first.** Default to passive techniques (banner grabbing, configuration review, authenticated read) before any active test. |
| 2 | **No exploitation that modifies data.** Proof-of-concept stops at *read* access or harmless markers (e.g., creating a uniquely named test object after written approval). |
| 3 | **No DoS / no fuzz against production.** Rate-limit scans; off-hours preferred for intrusive scans. |
| 4 | **No password cracking against live accounts.** If hashes obtained legitimately, crack offline on auditor-controlled hardware; results never exfiltrate cleartext to email/cloud. |
| 5 | **No social engineering of customers.** Only staff, only with HR + CEO knowledge. |
| 6 | **All findings validated** before reporting (manual confirmation; reproduce twice; rule out false positive). |
| 7 | **Severity** = CVSS v3.1 base + business overlay (data sensitivity, exposure, exploitability, business criticality). |
| 8 | **Personal data handling:** any incidental personal data observed is not exfiltrated; screenshots redacted; logged in Evidence Access Log. |
| 9 | **Stop conditions:** any production impact, any out-of-scope target, any law-enforcement-relevant artefact (e.g., child sexual abuse material) → STOP, notify CEO + Engagement Partner. |
| 10 | **Daily checkpoint** with ICT Manager: tests run, findings, anomalies, anything affecting production. |

## 5. Severity model (technical findings)
**Score = (CVSS_base × Exposure_factor × Data_sensitivity_factor)** mapped to:

| Range | Rating | SLA |
|-------|--------|-----|
| ≥ 9.0 or any unauthenticated RCE / member-data exposure | Critical | ≤ 7 days |
| 7.0–8.9 | High | ≤ 30 days |
| 4.0–6.9 | Medium | ≤ 90 days |
| 0.1–3.9 | Low | ≤ 180 days |
| 0 | Informational | Track |

Exposure factor: External=1.5, DMZ=1.2, Internal flat=1.1, Internal segmented=0.9.
Data sensitivity factor: Member PII/financial=1.5, Sensitive (DPA s.31)=1.7, Internal admin=1.2, Public=1.0.

---

## 4.1 External Assessment

**Objective:** Find what an internet attacker can see and exploit without credentials.
**Tools (defensive/safe):** OSINT (Shodan, Censys read-only, crt.sh, theHarvester, Amass passive), Nmap (rate-limited), Nuclei (read-only templates), Nikto (manual), Burp Suite Professional (manual), `testssl.sh`, `dig`/`whois`, `dnsrecon`. Avoid intrusive Metasploit modules unless RoE explicitly allows controlled exploitation against a non-production replica.

**Procedure (junior, step by step):**
1. **Asset discovery (passive).** Collect domains, subdomains, certificates, public IPs from approved scope.
2. **Service enumeration (active, low-rate).** `nmap -sS -sV --top-ports 1000 --min-rate 50 -oA …` per authorised host.
3. **Web TLS posture.** `testssl.sh` per HTTPS endpoint; flag TLS<1.2, weak ciphers, expired/wildcard misuse.
4. **Web reconnaissance.** Spider with Burp; identify mobile banking endpoints, admin portals, marketing site.
5. **Authenticated review** of the member portal using a test account provided by the SACCO (never use real member credentials).
6. **Vulnerability validation.** For any tool finding: reproduce manually; document request/response (redacted).
7. **Cloud asset check.** Misconfigured S3/Azure Blob, exposed Kubernetes API, exposed `.git`, exposed `.env`.
8. **Email security posture.** SPF, DKIM, DMARC (`p=reject` ideal), MTA-STS, TLS-RPT.

**Evidence:** scan outputs (Nmap XML, testssl JSON), Burp project, redacted screenshots, validation notes.

**What NOT to do:** brute-force login, DoS, full-fuzz on production endpoints, mass password spraying.

**Pass/Fail:** No Critical/High exposed; TLS posture A or A-; no exposed admin interfaces.

**Common false positives:** TLS warnings on non-customer-facing internal hostnames; "outdated" banners on patched backports.

---

## 4.2 Internal Assessment

**Objective:** Simulate insider/breached-endpoint perspective.
**Setup:** Auditor laptop attached to a switched port in a designated test VLAN per RoE; or jump host provided by SACCO.

**Procedure:**
1. **Discovery:** `nmap` of authorised internal ranges (rate-limited).
2. **AD enumeration (read-only):** BloodHound `SharpHound` collector run **with explicit written approval** (it queries LDAP); analyse offline on auditor laptop.
3. **SMB / share enumeration:** `crackmapexec smb -u <test-account> -p <test-pwd>`; identify world-readable shares with sensitive content (member lists, payslips).
4. **Service hardening:** check for SMBv1, LLMNR/NBT-NS (use `Responder` in *analyze-only* mode — no poisoning unless RoE authorises in lab segment), unsigned LDAP.
5. **Patch posture:** authenticated vulnerability scan (Nessus/OpenVAS) with **read-only credentials**; off-hours.
6. **EDR coverage check:** verify EDR agent installed on a sample of endpoints; do not bypass.
7. **Privileged path validation:** review BloodHound output for shortest paths to Domain Admin from low-priv user; report — do **not** exploit.

**Pass/Fail:** No Critical un-patched, no SMBv1, MFA on RDP for admins, no Kerberoastable high-priv accounts with weak SPN passwords.

---

## 4.3 Web Application (Member Portal / Admin Console)

**Standard:** OWASP WSTG v4.2; ASVS Level 2 for member portal, Level 3 for admin.

**Procedure (per OWASP Top 10 2021):**
| ID | Class | Test (manual + tool) |
|----|-------|----------------------|
| A01 | Broken Access Control | IDOR on member resources (change account ID in request); horizontal/vertical privilege escalation; force-browsing admin URLs |
| A02 | Cryptographic Failures | TLS posture; sensitive data over HTTP; password storage (verify via dev — never extract); JWT alg none; weak randomness |
| A03 | Injection | SQLi (read-only payloads, time-based on a non-prod replica only), LDAP injection, OS command, NoSQL |
| A04 | Insecure Design | Business-logic: negative loan repayment, race conditions on transfer, replay of OTP |
| A05 | Security Misconfiguration | Default creds, verbose errors, security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), directory listing |
| A06 | Vulnerable Components | Identify libraries (manual + retire.js / OWASP DC); cross-check CVEs |
| A07 | Identification & Auth | Session fixation, weak password policy, MFA bypass, account enumeration via differential responses |
| A08 | Software & Data Integrity | Unsigned updates, supply chain, deserialisation |
| A09 | Logging & Monitoring | Test login failure logging, admin action logging |
| A10 | SSRF | Internal URL fetch via webhook/avatar URL fields |

**API (OWASP API Top 10):** BOLA, broken authentication, excessive data exposure, lack of resources/rate limiting, BOPLA, mass assignment, security misconfig, injection, improper inventory management, unsafe consumption of APIs.

**Personal data rule:** during IDOR testing, the moment another member's data is observed, **stop, document the count and types observed, redact, and report**. Do not iterate to enumerate volumes.

---

## 4.4 Mobile Banking Application

**Standard:** OWASP MASVS v2 (Storage, Crypto, Auth, Network, Platform, Code, Resilience) + MASTG.

**Procedure:**
1. **Static analysis:** decompile APK/IPA in isolated lab (`apktool`, `jadx`, `MobSF`). Search for hardcoded secrets, API keys, URLs, weak crypto, debug flags.
2. **Storage analysis:** on rooted/jailbroken **test device** only. Inspect: app sandbox files, SQLite DBs, SharedPreferences, Keychain/Keystore use.
3. **Network:** verify TLS 1.2+, certificate pinning (test via mitmproxy on test device — pinning should resist), no cleartext endpoints.
4. **Authentication:** PIN/biometric flow, lockout, session timeout, token storage, MFA on sensitive actions (transfers).
5. **Platform misuse:** exported activities/services/providers, deep links, intent injection, WebView misconfig, screen-recording protection on sensitive screens.
6. **Anti-tampering & root/jailbreak detection:** presence and quality (informational; not a substitute for server-side controls).
7. **Server-side:** all client-side checks must be enforced server-side (no trust in client).

**Personal data rule:** test using SACCO-provided test accounts only.

---

## 4.5 USSD & Backend APIs

**Procedure:**
1. Review USSD flow design with telco aggregator; verify: session TTL, MSISDN validation, anti-replay, rate-limit, transaction signing.
2. API security: same as 4.3 web (OWASP API Top 10).
3. Confirm USSD does not display sensitive data unnecessarily (full account numbers, balances visible to anyone holding the SIM).
4. Verify SACCO logs USSD transactions with integrity protection.

---

## 4.6 Network & Infrastructure

**Procedure:**
1. **Architecture review:** obtain current diagram; validate by walking the racks and `traceroute` from sample nodes. Identify zones: Internet, DMZ, server, user, management, OT (if any), guest Wi-Fi, branch.
2. **Firewall config review:** export ruleset; check for `any/any` rules, overly permissive outbound, missing egress filtering, expired rules, undocumented rules, last review date.
3. **Segmentation testing:** from user VLAN, attempt to reach server VLAN management interfaces (RDP, SSH, SQL, NAV admin) — confirm blocked. From guest Wi-Fi, attempt to reach corporate — confirm blocked.
4. **Wireless:** WPA3 or WPA2-Enterprise; separate guest SSID; rogue AP scan; PMF; no WPS.
5. **Switches/routers:** SSH only (no Telnet), TACACS+/RADIUS auth, console password, AAA logging, port security on access ports, native VLAN ≠ user VLAN, unused ports disabled, STP guards (BPDU/Root).
6. **Out-of-band management** segregated.
7. **DNS:** internal/external split; no open recursion; logging enabled.
8. **CIS Benchmarks** for each device class.

**Pass/Fail:** Zero `any/any` rules; segmentation enforced; wireless guest isolated; no Telnet.

---

## 4.7 Database Security (SQL Server hosting NAV)

**Authority:** AUTH-CIS-BENCH SQL Server, AUTH-NIST-80053 SC/AC/AU, AUTH-DPA-44.

**Procedure (read-only, with DBA escort):**
1. **Inventory:** instance(s), edition, version, patch level (SQL Server 2014/2016 commonly under NAV 2017 — flag if past Microsoft support).
2. **Authentication mode:** prefer Windows Auth; if Mixed, justify; verify `sa` disabled or renamed with strong password; no SQL logins with `sysadmin` other than DBAs.
3. **Server roles:** members of `sysadmin`, `securityadmin`, `serveradmin` — least privilege.
4. **Database roles in NAV DB:** `db_owner` minimised; application uses dedicated service login with least privilege.
5. **Encryption:** TDE on NAV DB (recommended); TLS for SQL connections; Always Encrypted for highly sensitive columns (member national ID, MSISDN) `[VERIFY supported by NAV 2017 stack]`.
6. **Auditing:** SQL Server Audit enabled for: failed/successful logins, DDL, role changes, sensitive table access.
7. **Backups:** encrypted backups, restore-tested (Module 6), backup-set integrity check.
8. **Configuration baseline:** xp_cmdshell disabled, CLR off unless required, OLE Automation off, ad-hoc remote queries off, contained DB auth off, default trace on.
9. **Surface area:** SQL Browser disabled if not needed; dynamic ports controlled; no SQL exposed to internet.
10. **Patch level:** verify CU level vs. latest supported.

**Personal data:** never `SELECT *` on member tables. Use schema and counts only; if sample data needed, request a pseudonymised extract from DBA.

---

## 4.8 Email & User Awareness (technical layer)

1. SPF/DKIM/DMARC posture (recheck from §4.1).
2. Mail gateway: anti-malware, sandbox, URL rewriting, attachment policy, impersonation/BEC detection, DLP for outbound member data.
3. Mailbox hardening: MFA, legacy auth disabled, OAuth consent governance.
4. Phishing simulation (controlled) — see §4.9.

## 4.9 Social Engineering (controlled)

**Authority gate:** explicit written approval by CEO + HR + CISO; *not* by ICT alone (avoids tester-tester dynamic).

**Allowed (with approval):**
- Phishing email simulation to staff (no malware payload; benign tracking pixel/landing page).
- Pretext phone calls to a small approved sample.
- USB drop on premises (benign payload that beacons home only).
- Tailgating attempt at HQ entrance during business hours, with a designated stop-watcher.

**Prohibited:**
- Targeting customers or their families.
- Coercive or distressing scenarios.
- Capturing real credentials (use a benign "this was a simulation" landing page).
- Actions outside business hours.

**Output:** click rate, report rate, time-to-report, repeat offenders aggregated (no individual public naming).

## 4.10 Configuration Review (Windows, AD, Endpoint, Wi-Fi)

- CIS Benchmarks for Windows Server 2016/2019/2022, Windows 10/11, AD Domain Controllers.
- Endpoint hardening: BitLocker, EDR, application allow-listing where feasible, USB control, screen lock, local admin removed.
- Office 365 / M365 baseline (if used): Secure Score, Conditional Access, anti-phishing.

---

## 6. Reporting each finding (template — see [Templates/Finding-Template.md](Templates/Finding-Template.md))
Mandatory fields: ID, title, severity (with score), affected assets, condition, criteria (link to AUTH-… and REQ-…), cause, consequence, evidence references, exploitability, business impact, recommendation, owner, target date, retest method.

## 7. Validation & false-positive control
Every Critical/High finding requires:
- Reproduction by a second tester
- Screenshot/PCAP + tool output + manual confirmation
- Evidence that no false-positive condition (e.g., backported patch) exists

## 8. Common failure scenarios
1. Auditor runs full Nessus credentialed scan during business hours, slows NAV server.
2. Tester clicks "exploit" in Metasploit on production firewall (CMCA risk + outage).
3. Findings reported from raw Nuclei output without manual validation.
4. Personal data screenshots stored unredacted in working papers.
5. Phishing simulation captures real passwords (DPA & ethics breach).

## 9. Evidence
| EV-ID | Item |
|-------|------|
| EV-04-001 | Scope-confirmed target list signed by ICT |
| EV-04-002 | Tool outputs (raw, hashed) |
| EV-04-003 | Manual validation notes per finding |
| EV-04-004 | Redacted screenshots / PCAPs |
| EV-04-005 | Phishing simulation report (aggregated) |
| EV-04-006 | Network architecture diagram annotated |
| EV-04-007 | Firewall rule review workbook |
| EV-04-008 | DB configuration baseline workbook |
| EV-04-009 | Mobile app static/dynamic analysis report |
| EV-04-010 | Daily checkpoint log signed by ICT |

## 10. Retest
Re-execute the same procedure on the same target after remediation; new evidence dated post-fix; severity re-scored; finding closed only after independent re-validation.

## 11. Regulatory implications
- Critical web/mobile findings exposing member data → DPA s.43 breach considerations even if no exploitation occurred (depends on whether data was actually accessed).
- Pen-test execution itself must be authorised (CMCA 2018).

## 12. Data Protection considerations
- Reduce data exposure: pseudonymise where possible, redact in reports, secure transmission of evidence.
- DPIA may be needed if testing involves sensitive data (DPA s.31).

## 13. Security considerations for the auditor
- Encrypted laptops, EDR, isolated test VLAN, locked-down test devices for mobile, tool installs from trusted sources only, no auditor cloud uploads of raw scans.

## 14. Audit trail
- Every command run logged via session recording (`script` / asciinema / MobaXterm log) on auditor jump box.

---

## Completeness Checklist
- [ ] All 10 sub-modules executed within scope
- [ ] All findings validated
- [ ] Daily checkpoints signed

## Missing-Information Checklist
- [ ] Mobile app source / latest build
- [ ] USSD flow documentation

## Validation Checklist
- [ ] Senior tester peer review of Critical/High
- [ ] No production impact incidents

## Assumptions Register
| # | Assumption |
|---|------------|
| A-04-1 | Test accounts mirror real member privileges |
| A-04-2 | Network diagram is accurate |

## Open Risks
| # | Risk |
|---|------|
| OR-04-1 | Findings only reflect scope at test date |

## Dependencies
- RoE current
- Test accounts provisioned

## Recommended Next Steps
Proceed to [05-ERP-NAV-Data-Integrity.md](05-ERP-NAV-Data-Integrity.md).
