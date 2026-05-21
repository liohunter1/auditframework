# Rules of Engagement (RoE) — Technical Testing

**Engagement:** NAFASI SACCO Systems Audit `[Year]`
**Authority Anchor:** AUTH-DPA-2019, AUTH-CMCA-2018 (s.14/16 — written authorisation defence), AUTH-NIST-80053 CA-2/CA-8, AUTH-OWASP-WSTG.

> This RoE must be signed BEFORE any technical testing. Signed by SACCO CEO and ICT Manager. Without it, technical testing is unlawful under the Computer Misuse and Cybercrimes Act 2018.

---

## 1. Authorised testers (named individuals)

| Name | Role | Firm | National ID / Passport | Email | Phone |
|------|------|------|------------------------|-------|-------|
|  |  |  |  |  |  |

Background checks completed and on file.

## 2. Authorised activities
- [ ] External reconnaissance (passive)
- [ ] External vulnerability scanning (active, throttled)
- [ ] External penetration testing (no DoS, no destructive payloads)
- [ ] Internal vulnerability scanning
- [ ] Internal penetration testing
- [ ] Web application testing (authenticated + unauthenticated)
- [ ] Mobile application testing (static + dynamic, on test devices)
- [ ] USSD / API testing (test credentials only)
- [ ] Wi-Fi assessment
- [ ] Configuration review (read-only)
- [ ] Database review (read-only views, masked extracts)
- [ ] Phishing simulation (on agreed targets)
- [ ] Physical / tailgating (`[branches if in scope]`)
- [ ] Social engineering by phone (vishing)

## 3. Explicitly prohibited
- Denial of Service (DoS/DDoS) testing
- Destructive payloads, ransomware simulation that encrypts data
- Modification of production records
- Exfiltration of personal data beyond minimum proof samples (and only pseudonymised)
- Testing of systems not listed in the Asset Scope
- Use of personal devices for testing (firm-issued, hardened laptops only)
- Storing credentials outside the engagement vault

## 4. Asset scope (allow-list)

| Asset | IP / FQDN | Owner | Test window | Notes |
|-------|-----------|-------|-------------|-------|
|  |  |  |  |  |

## 5. Out-of-scope assets (deny-list)

| Asset | Reason |
|-------|--------|
| `[Third-party hosted services without written authorisation]` |  |

## 6. Test windows
- External testing: `[date]` `[time-time EAT]`
- Internal testing: `[date]` `[time-time EAT]`
- After-hours sensitive tests: `[date/time]` with on-call ICT staff present

## 7. Source IPs (for allow-listing & log correlation)

| IP | Purpose | Provider |
|----|---------|----------|
|  |  |  |

## 8. Credentials handling
- Test accounts created by SACCO with least privilege
- Credentials transmitted via SACCO password manager or sealed envelope
- Stored only in engagement vault
- Revoked within 24 hours of test conclusion (evidence required)

## 9. Communication & escalation
- **Daily standup:** `[time]`
- **Primary contact (SACCO):** ICT Manager `[name, phone]`
- **Secondary contact:** CISO/IT Security Lead `[name, phone]`
- **Auditor lead:** `[name, phone]`

## 10. Emergency stop
Either party may invoke "STOP TEST" by phone + email to immediately halt all testing. Trigger conditions include:
- Production outage suspected to be test-related
- Detection of an unrelated active intrusion (auditor pauses, SACCO IR engaged)
- Critical finding requiring immediate response
- Legal/regulatory inquiry

Resume only on written authorisation by SACCO CEO/ICT Manager.

## 11. Critical-finding handling
Critical findings (e.g., exposed credentials, active compromise) reported within **2 hours** of confirmation by phone + encrypted email, regardless of report cycle.

## 12. Evidence handling
- All evidence stored in engagement vault per [../07-Evidence-Working-Papers.md](../07-Evidence-Working-Papers.md).
- Personal data redacted/pseudonymised at point of capture.
- Chain-of-custody updated for any sensitive artifact.

## 13. Liability & insurance
Auditor maintains professional indemnity per engagement letter. SACCO acknowledges that authorised testing carries inherent residual risk despite best practices.

## 14. Legal authorisation
This RoE constitutes the written authorisation required under section 14/16 of the Computer Misuse and Cybercrimes Act 2018.

## 15. Sign-off

**SACCO CEO:** _______________________ Date: ___________
**SACCO ICT Manager:** _______________________ Date: ___________
**SACCO DPO:** _______________________ Date: ___________
**Auditor Engagement Partner:** _______________________ Date: ___________
**Auditor Lead Tester:** _______________________ Date: ___________
