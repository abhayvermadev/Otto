import { collection, addDoc, getDocs, query, orderBy, limit, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { getApiBaseUrl } from './apiConfig.ts';

export interface Breadcrumb {
  timestamp: number;
  message: string;
  category?: string;
  data?: Record<string, any>;
}

export interface ErrorReport {
  id?: string;
  errorId: string;
  message: string;
  name?: string;
  stack?: string;
  componentStack?: string;
  severity: 'fatal' | 'error' | 'warning';
  type: 'unhandled_error' | 'unhandled_rejection' | 'react_boundary' | 'api_failure' | 'custom';
  url: string;
  route: string;
  platform: 'web' | 'android' | 'pwa';
  userAgent: string;
  userId?: string;
  userEmail?: string;
  breadcrumbs: Breadcrumb[];
  timestamp: number;
  context?: Record<string, any>;
}

const recentBreadcrumbs: Breadcrumb[] = [];
const MAX_BREADCRUMBS = 20;
let currentUserId = 'anonymous';
let currentUserEmail = '';
let isInitialized = false;

export function addBreadcrumb(message: string, category: string = 'action', data?: Record<string, any>) {
  recentBreadcrumbs.push({
    timestamp: Date.now(),
    message,
    category,
    data,
  });
  if (recentBreadcrumbs.length > MAX_BREADCRUMBS) {
    recentBreadcrumbs.shift();
  }
}

export function setUserContext(userId?: string, userEmail?: string) {
  if (userId) currentUserId = userId;
  if (userEmail) currentUserEmail = userEmail;
}

function detectPlatform(): 'web' | 'android' | 'pwa' {
  if (typeof window === 'undefined') return 'web';
  if ((window as any).Capacitor?.isNativePlatform?.()) return 'android';
  if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
    return 'pwa';
  }
  return 'web';
}

/**
 * Dispatches an error report to Firestore (Crashlytics) and local server endpoint
 */
export async function reportError(
  error: Error | string,
  extra: {
    severity?: 'fatal' | 'error' | 'warning';
    type?: 'unhandled_error' | 'unhandled_rejection' | 'react_boundary' | 'api_failure' | 'custom';
    componentStack?: string;
    context?: Record<string, any>;
  } = {}
): Promise<string> {
  const errorObj = typeof error === 'string' ? new Error(error) : error;
  const errorId = `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const report: ErrorReport = {
    errorId,
    name: errorObj.name || 'Error',
    message: errorObj.message || String(error),
    stack: errorObj.stack || '',
    componentStack: extra.componentStack,
    severity: extra.severity || 'error',
    type: extra.type || 'custom',
    url: typeof window !== 'undefined' ? window.location.href : '',
    route: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '',
    platform: detectPlatform(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    userId: currentUserId,
    userEmail: currentUserEmail,
    breadcrumbs: [...recentBreadcrumbs],
    timestamp: Date.now(),
    context: extra.context,
  };

  // 1. Console visibility in development
  console.error('[OttO Crashlytics]', report.name, report.message, { errorId, context: extra.context });

  // 2. Dispatch to backend API
  try {
    fetch(`${getApiBaseUrl()}/api/errors/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    }).catch(() => {
      // Non-blocking
    });
  } catch {
    // Non-blocking
  }

  // 3. Dispatch to Firestore Crashlytics collection
  try {
    if (db) {
      const sanitizedReport: Record<string, any> = {};
      for (const [k, v] of Object.entries(report)) {
        if (v !== undefined) {
          sanitizedReport[k] = v;
        }
      }
      await addDoc(collection(db, 'error_reports'), sanitizedReport);
    }
  } catch (firestoreErr) {
    console.warn('[OttO Crashlytics] Cloud Firestore report sync skipped:', firestoreErr);
  }

  return errorId;
}

/**
 * Initializes global error listeners (window.onerror and window.onunhandledrejection)
 */
export function initErrorReporting(userId?: string, userEmail?: string) {
  if (isInitialized || typeof window === 'undefined') return;
  isInitialized = true;

  if (userId) currentUserId = userId;
  if (userEmail) currentUserEmail = userEmail;

  addBreadcrumb('App session initialized', 'lifecycle');

  window.addEventListener('error', (event) => {
    reportError(event.error || event.message, {
      severity: 'error',
      type: 'unhandled_error',
      context: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg = reason?.message || String(reason) || 'Unhandled Promise Rejection';
    reportError(reason instanceof Error ? reason : new Error(msg), {
      severity: 'error',
      type: 'unhandled_rejection',
      context: { reason: String(reason) },
    });
  });
}

/**
 * Fetches latest error reports from server/Firestore for Admin Dashboard
 */
export async function fetchErrorReports(): Promise<ErrorReport[]> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/errors/list`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.reports)) {
        return data.reports;
      }
    }
  } catch {
    // Fall back to Firestore
  }

  try {
    if (db) {
      const q = query(collection(db, 'error_reports'), orderBy('timestamp', 'desc'), limit(50));
      const snap = await getDocs(q);
      const list: ErrorReport[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...(doc.data() as ErrorReport) });
      });
      return list;
    }
  } catch (err) {
    console.warn('Failed to query error_reports from Firestore:', err);
  }

  return [];
}
