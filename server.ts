import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { handleChatApi } from './src/server/chatEndpoint.ts';
import { handleTtsApi } from './src/server/ttsEndpoint.ts';
import { handlePlayBillingApi } from './src/server/playBillingEndpoint.ts';
import {
  handleCashfreeCreateOrder,
  handleCashfreeVerifyOrder,
  handleCashfreeStatus,
  handleCashfreeWebhook,
} from './src/server/cashfreeEndpoint.ts';
import {
  handleReportErrorApi,
  handleListErrorsApi,
  handleClearErrorsApi,
} from './src/server/errorReportEndpoint.ts';
import {
  handleAuthRegister,
  handleAuthLogin,
  handleAuthPhone,
  handleSendSmsOtp,
  handleVerifySmsOtp,
  handleAuthResetPassword,
} from './src/server/authEndpoint.ts';
import {
  getAdminMetrics,
  updateUserPlanByAdmin,
  updateUserStatusByAdmin,
  resetUserUsageByAdmin,
  deleteUserByAdmin,
  updateSystemControlsByAdmin,
  generateExportCsv,
  recordUserHeartbeat,
  recordPaymentTransaction,
  isAuthorizedAdmin,
} from './src/server/adminService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const hasNginxProxy = Boolean(process.env.NGINX_PORT || process.env.DEFAULT_APP_PORT);
const PORT = process.env.APP_PORT
  ? Number(process.env.APP_PORT)
  : hasNginxProxy
  ? Number(process.env.DEFAULT_APP_PORT || 3000)
  : Number(process.env.PORT || 3000);

app.use(express.json());
app.use(express.static(path.resolve(__dirname, 'public')));

// Cashfree payment gateway routes
app.post('/api/payments/cashfree/create-order', (req, res) => {
  handleCashfreeCreateOrder(req, res);
});
app.post('/api/payments/cashfree/verify-order', (req, res) => {
  handleCashfreeVerifyOrder(req, res);
});
app.get('/api/payments/cashfree/status', (req, res) => {
  handleCashfreeStatus(req, res);
});
app.post('/api/payments/cashfree/webhook', (req, res) => {
  handleCashfreeWebhook(req, res);
});
app.post('/api/payments/record', (req, res) => {
  try {
    recordPaymentTransaction(req.body);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Crashlytics and error reporting routes
app.post('/api/errors/report', (req, res) => {
  handleReportErrorApi(req, res);
});
app.get('/api/errors/list', (req, res) => {
  handleListErrorsApi(req, res);
});
app.post('/api/errors/clear', (req, res) => {
  handleClearErrorsApi(req, res);
});

// Chat, TTS, Play Billing
app.all('/api/chat', (req, res) => {
  handleChatApi(req, res);
});
app.all('/api/tts', (req, res) => {
  handleTtsApi(req, res);
});
app.all('/api/play-billing/verify', (req, res) => {
  handlePlayBillingApi(req, res);
});

// Auth Endpoints
app.post('/api/auth/signup', (req, res) => {
  handleAuthRegister(req, res);
});
app.post('/api/auth/signin', (req, res) => {
  handleAuthLogin(req, res);
});
app.post('/api/auth/phone', (req, res) => {
  handleAuthPhone(req, res);
});
app.post('/api/auth/send-sms-otp', (req, res) => {
  handleSendSmsOtp(req, res);
});
app.post('/api/auth/verify-sms-otp', (req, res) => {
  handleVerifySmsOtp(req, res);
});
app.post('/api/auth/reset-password', (req, res) => {
  handleAuthResetPassword(req, res);
});

// Admin Operations
app.get('/api/admin/metrics', (req, res) => {
  const requesterEmail = (req.headers['x-admin-email'] as string) || (req.query.email as string) || '';
  const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
  if (!isAuthorizedAdmin(requesterEmail, token)) {
    return res.status(403).json({ error: 'Access denied: Admin authorization required' });
  }
  const metrics = getAdminMetrics(requesterEmail);
  res.json(metrics);
});

app.post('/api/admin/user-plan', (req, res) => {
  try {
    const data = req.body || {};
    const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
    const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
    if (!isAuthorizedAdmin(requesterEmail, token)) {
      return res.status(403).json({ error: 'Access denied: Admin authorization required' });
    }
    const success = updateUserPlanByAdmin(
      requesterEmail,
      data.targetUserId || data.userId,
      Boolean(data.isPremium),
      data.planName || data.newPlan || ''
    );
    res.json({ success });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/admin/user-status', (req, res) => {
  try {
    const data = req.body || {};
    const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
    const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
    if (!isAuthorizedAdmin(requesterEmail, token)) {
      return res.status(403).json({ error: 'Access denied: Admin authorization required' });
    }
    const success = updateUserStatusByAdmin(
      requesterEmail,
      data.targetUserId,
      data.status,
      data.reason
    );
    res.json({ success });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/admin/user-reset-usage', (req, res) => {
  try {
    const data = req.body || {};
    const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
    const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
    if (!isAuthorizedAdmin(requesterEmail, token)) {
      return res.status(403).json({ error: 'Access denied: Admin authorization required' });
    }
    const success = resetUserUsageByAdmin(requesterEmail, data.targetUserId);
    res.json({ success });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/admin/user-delete', (req, res) => {
  try {
    const data = req.body || {};
    const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
    const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
    if (!isAuthorizedAdmin(requesterEmail, token)) {
      return res.status(403).json({ error: 'Access denied: Admin authorization required' });
    }
    const success = deleteUserByAdmin(requesterEmail, data.targetUserId);
    res.json({ success });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/admin/system-controls', (req, res) => {
  try {
    const data = req.body || {};
    const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
    const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
    if (!isAuthorizedAdmin(requesterEmail, token)) {
      return res.status(403).json({ error: 'Access denied: Admin authorization required' });
    }
    const success = updateSystemControlsByAdmin(requesterEmail, data.controls || {});
    res.json({ success });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/admin/export-csv', (req, res) => {
  const requesterEmail = (req.headers['x-admin-email'] as string) || (req.query.email as string) || '';
  const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
  if (!isAuthorizedAdmin(requesterEmail, token)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const csv = generateExportCsv(requesterEmail);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="otto_admin_users_export.csv"');
  res.send(csv);
});

app.post('/api/telemetry/heartbeat', (req, res) => {
  try {
    const data = req.body || {};
    if (data.userId) {
      recordUserHeartbeat({
        userId: data.userId,
        userEmail: data.userEmail,
        userName: data.userName,
        authProvider: data.authProvider,
        platform: data.platform,
        isFirstLaunch: data.isFirstLaunch,
      });
    }
    res.json({ status: 'recorded' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/download/release-zip', (_req, res) => {
  const zipCandidates = [
    path.resolve(__dirname, 'releases/otto-app-v2.0.3-release.zip'),
    path.resolve(__dirname, 'releases/otto-app-v2.0.2-release.zip'),
    path.resolve(__dirname, 'otto-app-v1.0.12-release.zip'),
    path.resolve(__dirname, 'otto-app-v1.0.8-release.zip'),
    path.resolve(__dirname, 'public/otto-app-v1.0.8-release.zip'),
  ];
  const found = zipCandidates.find((p) => fs.existsSync(p));
  if (found) {
    res.download(found);
  } else {
    res.status(404).send('Not found');
  }
});

const publicTermsPath = path.resolve(__dirname, 'public/terms.html');
const publicPrivacyPath = path.resolve(__dirname, 'public/privacy.html');

app.get(['/terms', '/terms-of-service', '/terms-of-use'], (_req, res, next) => {
  if (fs.existsSync(publicTermsPath)) {
    return res.sendFile(publicTermsPath);
  }
  next();
});

app.get(['/privacy', '/privacy-policy'], (_req, res, next) => {
  if (fs.existsSync(publicPrivacyPath)) {
    return res.sendFile(publicPrivacyPath);
  }
  next();
});

const distPath = path.resolve(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // If a hashed JS/CSS asset in /assets is requested and wasn't found by express.static,
  // return 404 with no-cache so the client reloads fresh index.html instead of executing HTML as JS.
  app.use('/assets', (_req, res) => {
    res.status(404).set('Cache-Control', 'no-cache, no-store, must-revalidate').send('Asset not found');
  });

  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
