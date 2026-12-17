import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const outputPath = path.resolve(process.cwd(), 'public/otto_soc2_compliance_pack.pdf');
const doc = new PDFDocument({ margin: 50, size: 'A4' });

doc.pipe(fs.createWriteStream(outputPath));

// Title Page / Header
doc.fontSize(24).font('Helvetica-Bold').text('OttO Companion Platform', { align: 'center' });
doc.fontSize(14).font('Helvetica').text('SOC 2 Type II Readiness & Security Governance Pack', { align: 'center' });
doc.moveDown(0.5);
doc.fontSize(10).fillColor('#666666').text('Effective Date: October 2026 | Version: 1.0 | Status: Audit-Ready Architecture', { align: 'center' });
doc.moveDown(1.5);
doc.strokeColor('#cccccc').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
doc.moveDown(1.5);

doc.fillColor('#222222');

// Section 1
doc.fontSize(16).font('Helvetica-Bold').text('1. Executive Overview & Security Constitution');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  'OttO is an AI emotional well-being companion built on modern cloud architecture. This document outlines the technical, operational, and organizational security controls implemented across the codebase and cloud infrastructure in accordance with the American Institute of Certified Public Accountants (AICPA) Trust Services Criteria for SOC 2 Type II compliance.'
);
doc.moveDown(1);

// Section 2
doc.fontSize(16).font('Helvetica-Bold').text('2. Information Security Policy (AICPA CC2.1, CC5.1, CC5.3)');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  '• Confidentiality by Design: User emotional reflections and chat transcripts belong solely to the user. OttO operates under a strict zero-sale, zero-advertiser, zero-data-broker policy.\n' +
  '• Defense-in-Depth: Multi-layered security is enforced across network perimeter, application middleware, database security rules, and client storage isolation.\n' +
  '• Principle of Least Privilege (PoLP): Access to cloud instances, deployment pipelines, and administrative functions is granted strictly on a need-to-know basis.'
);
doc.moveDown(1);

// Section 3
doc.fontSize(16).font('Helvetica-Bold').text('3. Network Security & Cryptographic Controls (CC6.1, CC6.6, CC6.7)');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  '• Encryption in Transit: All client-to-server traffic is encrypted using TLS 1.3 / TLS 1.2. The server strictly enforces HTTP Strict Transport Security (HSTS) with max-age=31536000; includeSubDomains; preload to protect against SSL stripping attacks.\n' +
  '• Defensive HTTP Headers: The server automatically injects X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, Referrer-Policy: strict-origin-when-cross-origin, and modern Permissions-Policy directives.\n' +
  '• Encryption at Rest: Google Cloud Firestore enforces automated server-side AES-256 encryption across all persistent database records.'
);
doc.moveDown(1);

// Section 4
doc.fontSize(16).font('Helvetica-Bold').text('4. Audit Logging & Monitoring Architecture (CC7.2, CC7.3)');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  '• Dedicated Audit Vault: The platform features an automated security audit logging engine (auditService.ts) tracking authentication events, administrative actions, and safety interventions.\n' +
  '• PII Pseudonymization: Audit log entries use SHA-256 salted hashes for user and IP identifiers. Raw user messages, transcripts, and passwords are never written to audit logs.\n' +
  '• Inspection API: Authorized compliance officers can query structured audit metrics via /api/admin/audit-logs.'
);
doc.moveDown(1);

// Section 5
doc.fontSize(16).font('Helvetica-Bold').text('5. Data Subject Rights & Right-to-be-Forgotten (Privacy P4.2, P4.3)');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  '• One-Click Data Erasure: Users can permanently purge all stored memories, personal background details, and conversation histories via the Account & Privacy settings.\n' +
  '• Atomic Purge Pipeline: The purgeUserAllData service simultaneously clears local device storage, updates Firestore records with purged flags, and logs a verified USER_DATA_PURGED audit event.'
);
doc.moveDown(1);

// Section 6
doc.fontSize(16).font('Helvetica-Bold').text('6. Vendor & Subprocessor Inventory (CC9.2)');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  '1. Google Cloud Platform (GCP): Hosting (Cloud Run), Database (Firestore). Certifications: SOC 1/2/3, ISO 27001, HIPAA, FedRAMP.\n' +
  '2. Google Gemini API: Natural language processing & emotional safety grounding. Governed under Google Cloud Enterprise DPA and SOC 2 Type II.\n' +
  '3. Google Play Billing: In-app passes & subscriptions. Governed under PCI-DSS Level 1 & SOC 2.'
);
doc.moveDown(1);

// Section 7
doc.fontSize(16).font('Helvetica-Bold').text('7. Incident Response & Disaster Recovery (CC7.4, A1.2)');
doc.moveDown(0.5);
doc.fontSize(10).font('Helvetica').text(
  '• Recovery Point Objective (RPO): < 1 hour via automated Google Cloud continuous data backup.\n' +
  '• Recovery Time Objective (RTO): < 15 minutes via containerized auto-healing Cloud Run deployments.\n' +
  '• Emergency Pause Switch: Administrators maintain an instantaneous killswitch (isEmergencyAiPaused) to halt AI completions immediately if anomalous activity is identified.'
);

doc.end();
console.log('PDF generation finished:', outputPath);
