# Module 7 — Evidence & Working Papers

**Authority Anchor:** AUTH-ISO27001 A.5.28 (collection of evidence), A.5.34 (privacy and PII protection), AUTH-NIST-80086 (computer forensics integration of evidence), AUTH-NIST-80088 (media sanitisation), AUTH-DPA-2019 s.41/44 (security & integrity of personal data the auditor processes), ICPAK / IAASB working-paper standards (auditor professional standards) `[VERIFY firm policy]`.

---

## 1. Purpose
Define how evidence is **identified, captured, named, hashed, stored, accessed, redacted, retained, retrieved, and destroyed** so the engagement is defensible to the SACCO Board, SASRA, ODPC, and (if challenged) a court — while complying with the DPA in the auditor's own handling of personal data.

## 2. Scope
All artifacts collected or generated in Modules 1–6 and 8–9.

## 3. Working-paper structure (mandatory folder layout)

```
/NAFASI-2026-Engagement/
  00-Engagement-Setup/        (EV-01-*)
  01-Legal-DPA/               (EV-02-*)
  02-Governance-ITGC/         (EV-03-*)
  03-Technical/               (EV-04-*)
    /external/
    /internal/
    /web/
    /mobile/
    /ussd-api/
    /network/
    /database/
    /email-awareness/
    /social-engineering/
    /config-review/
  04-ERP-NAV/                 (EV-05-*)
  05-DR-Backup/               (EV-06-*)
  06-Reporting/               (EV-08-*)
  07-Retest/                  (EV-09-*)
  Z-Admin/
    Evidence-Index.md
    Evidence-Access-Log.md
    Hash-Manifest.txt
    Module-Signoff-Register.md
    Assumptions-Register.md
    Open-Risks-Register.md
    Communications-Log.md
```

## 4. Evidence numbering standard

`EV-MM-NNN[-vX]` where:
- `MM` = module (01–09)
- `NNN` = sequential within module (3 digits, zero-padded)
- `-vX` optional version suffix when re-collected after remediation

Examples: `EV-04-017`, `EV-05-009-v2`.

Every evidence file is referenced in `Z-Admin/Evidence-Index.md` (template below).

## 5. File-naming convention

`EV-MM-NNN__short-description__YYYY-MM-DD__collector-initials.ext`

Examples:
- `EV-03-005__AD-priv-groups-export__2026-05-14__AK.csv`
- `EV-04-017__nav-portal-burp-project__2026-05-15__JM.burp`
- `EV-05-005__interest-recompute-workbook__2026-05-16__SN.xlsx`

Rules:
- Lowercase only; hyphens, no spaces
- Date in ISO-8601
- Collector = engagement-team initials (named in roster)

## 6. Hash & integrity

For every evidence file:
1. Compute SHA-256 at time of collection.
2. Append to `Z-Admin/Hash-Manifest.txt` with: filename, hash, size, timestamp, collector.
3. On any re-export or transmission outside the vault, re-verify hash and log.

Sample line:
```
EV-04-017__nav-portal-burp-project__2026-05-15__JM.burp  SHA256=ab12...  Size=4587213  Time=2026-05-15T19:42:11+03:00  Collector=JM
```

## 7. Storage & access controls

| Control | Requirement |
|---------|-------------|
| Vault | Engagement-firm-managed, encrypted at rest (AES-256), MFA-protected |
| Access | Named engagement team members only; least privilege; time-bound |
| Logging | Every access logged in `Evidence-Access-Log.md` |
| Transmission | TLS only; never email of personal data; signed download links from vault |
| Devices | Auditor laptops with full-disk encryption + EDR; no USB except controlled chain-of-custody |
| Backup | Vault is itself backed up by firm IT under firm policy |

## 8. Personal-data handling within evidence

The DPA applies to the auditor as a **processor** (Module 1, controller-processor clause).

Rules:
1. **Minimisation:** request the smallest dataset that proves the point.
2. **Pseudonymisation:** for analytics, prefer hashed Member IDs and salted MSISDN; map kept separately, encrypted, accessed only when re-identification is essential and approved by Lead Auditor.
3. **Redaction in deliverables:** all personal data (National ID, KRA PIN, full account number, MSISDN, name, address) **must** be redacted in:
   - Final report and appendices
   - Screenshots in working papers retained beyond 30 days post-acceptance
   - Any artifact circulated outside the engagement team
4. **Redaction technique:** use opaque redaction in the source format (e.g., PDF redaction tool that removes the underlying text), not visual highlight only. Validate by extracting text from redacted file.
5. **Exfiltration:** prohibited. No personal data on personal devices or personal cloud accounts.
6. **Sensitive personal data (DPA s.31):** treated with elevated controls — additional access approval, encryption key separation.

## 9. Chain of custody (forensically-relevant evidence)

For evidence likely to be relied on by Board, SASRA, ODPC, or law enforcement (e.g., suspected fraud artefacts from Module 5):

| Field | Detail |
|-------|--------|
| Item ID | EV-… |
| Description | What it is |
| Source system | Hostname, location |
| Collection method | Tool, command, timestamp |
| Collector | Name + signature |
| Hash | SHA-256 |
| Witness | Second team member + signature |
| Storage location | Vault path |
| Each transfer | From / To / Timestamp / Reason / Hash re-verified |

Use [Templates/Chain-of-Custody.md](Templates/Chain-of-Custody.md).

## 10. Screenshot rules

- Capture full window with timestamp visible (clock or terminal `date` command).
- Caption: hostname, who captured, why captured, related test ID.
- Redact personal data **before** saving.
- For terminal sessions: prefer `script(1)` / asciinema / `Start-Transcript`; full-session log preferred over individual screenshots.

## 11. Log retention rules

- **Engagement working papers:** retain per firm professional-standards policy (commonly 7+ years for regulated audits) `[VERIFY firm policy]`.
- **Personal data within working papers:** retain only as long as necessary to support the audit opinion; redact or destroy at 30 days post-report-acceptance unless litigation hold; re-derivable evidence preferred over storing raw PII.
- **Hash manifests, access logs, signoffs:** retain for full retention period.

## 12. Secure disposal (per AUTH-NIST-80088)

| Media | Method |
|-------|--------|
| Cloud vault objects | Cryptographic erasure (rotate key + delete) + provider deletion confirmation |
| Auditor laptop SSD | Cryptographic erasure (BitLocker key destruction) at end-of-engagement re-image |
| USB media | Crypto-erase + physical destruction for any media that held personal data |
| Paper | Cross-cut shred + certificate of destruction |

Document destruction with a signed Destruction Memo (in `Z-Admin/`).

## 13. Quality checks (Senior Auditor)

- [ ] Every finding cites at least one EV-ID
- [ ] Every EV-ID resolves to a file present in vault with matching hash
- [ ] No personal data appears unredacted outside the vault
- [ ] Access log shows no orphan accesses
- [ ] Working-paper folder structure complete

## 14. Common failure scenarios

1. Auditor sends a screenshot containing member National ID via WhatsApp. Immediate DPA breach by the auditor.
2. Burp project saved with cookies containing session tokens emailed to client — token leakage.
3. Screenshots redacted with black highlight in PowerPoint that does not remove underlying text — re-extractable.
4. SQL exports stored on personal Google Drive for "convenience".
5. End of engagement: laptop reimaged but USB used during fieldwork forgotten in laptop bag.

## 15. Evidence Index template (excerpt)

```
| EV-ID       | Module | Description                          | Source           | Collector | Date       | SHA-256 (short) | Personal Data? | Status |
|-------------|--------|--------------------------------------|------------------|-----------|------------|-----------------|----------------|--------|
| EV-01-001   | 1      | Board authorisation minute           | SACCO secretary  | AK        | 2026-05-10 | a1b2c3…         | No             | Final  |
| EV-03-005   | 3      | AD privileged groups export          | DC01             | AK        | 2026-05-13 | d4e5f6…         | Yes (names)    | Final  |
| EV-05-005   | 5      | Interest recomputation workbook      | NAV-BCK analytics| SN        | 2026-05-16 | 7g8h9i…         | Pseudonymised  | Final  |
```

## 16. Module sign-off register (Z-Admin)

```
| Module | Senior Auditor | Date       | Engagement Partner | Date       |
|--------|----------------|------------|--------------------|------------|
| 1      |                |            |                    |            |
| 2      |                |            |                    |            |
| ...    |                |            |                    |            |
```

## 17. Communications log

Every material call/meeting/email with the SACCO logged with: date, attendees, topic, decisions, follow-ups. Used to defend any later "we never said that" disputes.

## 18. Regulatory implications
- DPA: poor evidence handling itself is a breach by the auditor.
- ODPC: may request to inspect processor records (Module 1 contract permits).
- ICPAK / IAASB: working-paper completeness is professional obligation.

## 19. DPA touchpoint summary
| DPA principle | Module 7 control |
|---------------|------------------|
| Minimisation | Pseudonymise; request least data |
| Storage limitation | 30-day post-report destruction of raw PII |
| Integrity | Hashes; chain of custody |
| Confidentiality | Vault + access log |
| Accountability | Index, signoffs, destruction memo |

## 20. Audit trail of the audit
This module *is* the audit trail. Every other module references EV-IDs maintained here.

---

## Completeness Checklist
- [ ] Vault initialised
- [ ] Naming/hashing in use from day 1
- [ ] Access log live

## Missing-Information Checklist
- [ ] Firm retention-policy reference confirmed `[VERIFY]`

## Validation Checklist
- [ ] Spot-check 10% of EV-IDs against vault and hashes monthly during engagement

## Assumptions Register
| # | Assumption |
|---|------------|
| A-07-1 | Firm-managed vault meets DPA security |

## Open Risks
| # | Risk |
|---|------|
| OR-07-1 | Personal data leakage by team member |

## Dependencies
- All modules

## Recommended Next Steps
Proceed to [08-Reporting-Remediation.md](08-Reporting-Remediation.md).
