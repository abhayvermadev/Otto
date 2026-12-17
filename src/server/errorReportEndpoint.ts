import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const ERROR_STORE_FILE = path.resolve(process.cwd(), 'error_telemetry_store.json');

export interface ServerErrorReport {
  errorId: string;
  name?: string;
  message: string;
  stack?: string;
  componentStack?: string;
  severity: 'fatal' | 'error' | 'warning';
  type: string;
  url?: string;
  route?: string;
  platform?: string;
  userAgent?: string;
  userId?: string;
  userEmail?: string;
  breadcrumbs?: any[];
  timestamp: number;
  context?: any;
}

interface ErrorStoreData {
  reports: ServerErrorReport[];
  totalCount: number;
  lastReportedAt?: number;
}

function loadErrorStore(): ErrorStoreData {
  try {
    if (fs.existsSync(ERROR_STORE_FILE)) {
      const raw = fs.readFileSync(ERROR_STORE_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed reading error store, creating fresh:', e);
  }
  return { reports: [], totalCount: 0 };
}

function saveErrorStore(data: ErrorStoreData) {
  try {
    // Keep last 150 reports to avoid unbound file growth
    if (data.reports.length > 150) {
      data.reports = data.reports.slice(0, 150);
    }
    fs.writeFileSync(ERROR_STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to save error store:', err);
  }
}

export function handleReportErrorApi(req: IncomingMessage | Request, res: ServerResponse | Response) {
  const saveAndRespond = (report: ServerErrorReport) => {
    try {
      if (!report.message) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'message is required' }));
        return;
      }

      const store = loadErrorStore();
      store.reports.unshift({
        ...report,
        errorId: report.errorId || `err_${Date.now()}`,
        timestamp: report.timestamp || Date.now(),
      });
      store.totalCount = (store.totalCount || 0) + 1;
      store.lastReportedAt = Date.now();
      saveErrorStore(store);

      console.warn(`[Crashlytics Server Log] [${report.severity || 'error'}] ${report.type || 'error'}: ${report.message}`);

      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ status: 'logged', errorId: report.errorId }));
    } catch (err: any) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: err.message }));
    }
  };

  // If express.json() already parsed the body
  const expressBody = (req as Request).body;
  if (expressBody && typeof expressBody === 'object' && Object.keys(expressBody).length > 0) {
    saveAndRespond(expressBody as ServerErrorReport);
    return;
  }

  // Otherwise read stream
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', () => {
    try {
      const parsed = JSON.parse(body || '{}');
      saveAndRespond(parsed);
    } catch (e: any) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'invalid json: ' + e.message }));
    }
  });
}

export function handleListErrorsApi(_req: IncomingMessage | Request, res: ServerResponse | Response) {
  const store = loadErrorStore();
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(store));
}

export function handleClearErrorsApi(_req: IncomingMessage | Request, res: ServerResponse | Response) {
  const store = { reports: [], totalCount: 0, lastReportedAt: Date.now() };
  saveErrorStore(store);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ status: 'cleared' }));
}
