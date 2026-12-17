import crypto from 'crypto';

export type AuditEventType =
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILED'
  | 'AUTH_REGISTRATION'
  | 'AUTH_PASSWORD_RESET'
  | 'AUTH_LOGOUT'
  | 'CHAT_MESSAGE_PROCESSED'
  | 'SAFETY_INTERCEPTION_VIOLENCE'
  | 'CRISIS_HELPLINE_PRESENTED'
  | 'USER_DATA_EXPORT'
  | 'USER_DATA_PURGED'
  | 'ADMIN_ACCESS_ATTEMPT'
  | 'ADMIN_ACTION_MODIFICATION'
  | 'SYSTEM_CONTROL_UPDATED';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  eventType: AuditEventType;
  userIdHash?: string;
  ipHash?: string;
  platform?: string;
  status: 'SUCCESS' | 'BLOCKED' | 'FLAGGED' | 'FAILED';
  metadata?: Record<string, string | number | boolean | null>;
}

// In-memory sliding circular log for fast audit inspections (holds last 1000 events)
const AUDIT_BUFFER_MAX = 1000;
const inMemoryAuditLogs: AuditLogEntry[] = [];

/**
 * SHA-256 pseudonymizer to protect PII while maintaining audit traceability
 */
export function hashIdentifier(raw?: string): string | undefined {
  if (!raw) return undefined;
  return crypto.createHash('sha256').update(raw.trim().toLowerCase()).digest('hex').substring(0, 16);
}

/**
 * Records a SOC 2 audit log entry.
 * Note: Never includes raw user chat contents, transcripts, or passwords.
 */
export function recordAuditLog(params: {
  eventType: AuditEventType;
  userId?: string;
  ip?: string;
  platform?: string;
  status?: 'SUCCESS' | 'BLOCKED' | 'FLAGGED' | 'FAILED';
  metadata?: Record<string, string | number | boolean | null>;
}): AuditLogEntry {
  const entry: AuditLogEntry = {
    id: `audit_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    timestamp: new Date().toISOString(),
    eventType: params.eventType,
    userIdHash: hashIdentifier(params.userId),
    ipHash: hashIdentifier(params.ip),
    platform: params.platform || 'web',
    status: params.status || 'SUCCESS',
    metadata: params.metadata,
  };

  // Add to buffer
  inMemoryAuditLogs.unshift(entry);
  if (inMemoryAuditLogs.length > AUDIT_BUFFER_MAX) {
    inMemoryAuditLogs.pop();
  }

  // Structured stdout log for GCP Cloud Logging ingestion
  console.log(`[SOC2-AUDIT] ${JSON.stringify(entry)}`);

  return entry;
}

/**
 * Retrieves audit log summary for compliance inspection
 */
export function getRecentAuditLogs(limit = 100, filterType?: AuditEventType): AuditLogEntry[] {
  let logs = inMemoryAuditLogs;
  if (filterType) {
    logs = logs.filter((l) => l.eventType === filterType);
  }
  return logs.slice(0, Math.min(limit, AUDIT_BUFFER_MAX));
}

/**
 * Generates an audit summary metrics report for compliance auditors
 */
export function getAuditSummary(): {
  totalLoggedEvents: number;
  recentCount: number;
  eventsByType: Record<string, number>;
  safetyInterceptionCount: number;
  dataPurgeCount: number;
} {
  const eventsByType: Record<string, number> = {};
  let safetyInterceptionCount = 0;
  let dataPurgeCount = 0;

  for (const log of inMemoryAuditLogs) {
    eventsByType[log.eventType] = (eventsByType[log.eventType] || 0) + 1;
    if (log.eventType === 'SAFETY_INTERCEPTION_VIOLENCE' || log.eventType === 'CRISIS_HELPLINE_PRESENTED') {
      safetyInterceptionCount++;
    }
    if (log.eventType === 'USER_DATA_PURGED') {
      dataPurgeCount++;
    }
  }

  return {
    totalLoggedEvents: inMemoryAuditLogs.length,
    recentCount: inMemoryAuditLogs.length,
    eventsByType,
    safetyInterceptionCount,
    dataPurgeCount,
  };
}
