# OttO Security & Governance Documentation Pack (SOC 2 Type II Readiness)

**Organization**: OttO Companion Platform  
**Effective Date**: October 1, 2026  
**Audience**: Internal Engineering, Infrastructure Administrators, AICPA / SOC 2 Auditors  
**Scope**: All systems, services, data repositories, and cloud workloads supporting the OttO platform.

---

## 1. Information Security Policy (ISP) - [AICPA CC2.1, CC5.1, CC5.3]

### 1.1 Purpose & Objective
This policy establishes mandatory security baselines to safeguard confidential user mental wellness conversations, account credentials, and platform infrastructure against unauthorized access, loss, or disclosure.

### 1.2 Core Security Tenets
1. **Confidentiality by Architecture**: Mental wellness reflections and conversations belong exclusively to the user. OttO enforces a zero-sale, zero-ad-broker, and zero-cross-tenant sharing architecture.
2. **Defense-in-Depth**: Security controls are enforced at network edge, runtime containers, database layers, and client storage.
3. **Least Privilege (PoLP)**: Access to cloud resources, administrative endpoints, and code repositories is restricted strictly to authorized individuals based on verified business need.
4. **Auditability**: All critical access, authentication attempts, safety interceptions, and data deletions generate immutable audit records.

---

## 2. Access Control & Identity Governance Policy - [AICPA CC6.1, CC6.2, CC6.3]

### 2.1 User Authentication
* End-user accounts authenticate via verified email/password with cryptographic salted hashing (SHA-256 with unique platform salt), Google OAuth 2.0 PKCE, or Indian Mobile Phone SMS OTP verification.
* Authentication attempts are logged with event type, timestamp, platform tag, and pseudonymized user/IP hashes.

### 2.2 Administrative Access Control
* Admin endpoints (`/api/admin/*`) require explicit cryptographic identity checks (`isAuthorizedAdmin`), validating authorized administrative emails and secure keys.
* Direct production database read access to individual conversation logs is strictly restricted. Developers test against local emulators or staging environments.

### 2.3 Personnel Credential Lifecycle
* All team members with repository or cloud access must enforce Multi-Factor Authentication (MFA / 2FA) on GitHub and Google Cloud.
* When team members depart, access credentials are systematically revoked within 24 hours.

---

## 3. Data Protection, Encryption & Retention Policy - [AICPA CC6.6, CC6.7, Privacy P4.2]

### 3.1 Encryption in Transit
* All external communications to `api/chat`, `api/tts`, and static web assets strictly enforce Transport Layer Security (TLS 1.3 / TLS 1.2).
* HTTP Strict Transport Security (HSTS) is enabled with `max-age=31536000; includeSubDomains; preload` to prevent protocol downgrade attacks.

### 3.2 Encryption at Rest
* Cloud database collections (Google Cloud Firestore) enforce standard AES-256 server-side encryption at rest managed by Google Cloud Platform.
* Local device storage caches session tokens and UI themes in isolated browser sandbox storage.

### 3.3 Data Subject Rights & "Right to be Forgotten" (P4.2, P4.3)
* Users retain full autonomy to purge their conversation memory and account associations at any time.
* The application provides a verified atomic function (`purgeUserAllData` / `/api/user/purge-data`) that wipes local browser caches, clears Firestore memory banks, and generates an audit log confirmation.

---

## 4. Incident Response & Vulnerability Management Plan - [AICPA CC7.3, CC7.4]

### 4.1 Incident Classification
* **Severity 1 (Critical)**: Active breach of user data, unauthorized administrative access, or complete service outage.
* **Severity 2 (High)**: Intermittent API disruption or potential security bug in non-production environment.
* **Severity 3 (Medium/Low)**: Minor non-exploitable anomaly or informational security alert.

### 4.2 Incident Response Workflow
1. **Identification**: Alert triggered via server audit logs, Google Cloud Monitoring, or external bug report.
2. **Containment**: Emergency AI Killswitch activated (`isEmergencyAiPaused`) if malicious prompt injection or anomalous API abuse is detected.
3. **Eradication**: Root cause isolated in container or code layer, patched, tested, and redeployed via verified Git commits.
4. **Post-Mortem**: Documented root-cause analysis (RCA) filed within 72 hours, recording timeline, impact, and preventive remediation.

---

## 5. Vendor & Third-Party Risk Management Policy - [AICPA CC9.2]

All third-party subprocessors handling or transmitting data are inventoried, audited for SOC 2 / ISO 27001 compliance, and governed under Data Processing Agreements (DPA):

| Subprocessor | Purpose | SOC 2 / Security Certifications | Location |
| :--- | :--- | :--- | :--- |
| **Google Cloud Platform (GCP)** | Hosting (Cloud Run), Database (Firestore) | SOC 1/2/3, ISO 27001, HIPAA, FedRAMP | Global / US / Asia |
| **Google Gemini API** | AI Conversation & Safety Grounding | SOC 2 Type II, Google Enterprise DPA | Cloud Enterprise |
| **Google Play Billing** | Subscription & Pass Processing | PCI-DSS Level 1, SOC 2 | Global |

---

## 6. Disaster Recovery & Business Continuity SOP - [AICPA A1.2, A1.3]

* **High Availability**: OttO runs on containerized Google Cloud Run infrastructure with automatic horizontal autoscaling and multi-zone redundancy.
* **Recovery Point Objective (RPO)**: < 1 hour (via automated continuous Firestore point-in-time recovery).
* **Recovery Time Objective (RTO)**: < 15 minutes (via automated container redeployment from version-controlled container image registries).
* **Backups**: Database snapshots are managed continuously by Google Cloud Platform infrastructure.
