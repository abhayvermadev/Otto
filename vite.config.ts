import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';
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

function apiPlugin(): Plugin {
  return {
    name: 'otto-api-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Zip downloads
        if (req.url === '/download/release-zip' || req.url?.startsWith('/download/release-zip?')) {
          const zipCandidates = [
            path.resolve(__dirname, 'releases/otto-app-v2.0.3-release.zip'),
            path.resolve(__dirname, 'releases/otto-app-v2.0.2-release.zip'),
            path.resolve(__dirname, 'otto-app-v1.0.12-release.zip'),
            path.resolve(__dirname, 'otto-app-v1.0.8-release.zip'),
            path.resolve(__dirname, 'public/otto-app-v1.0.8-release.zip'),
          ];
          const found = zipCandidates.find((p) => fs.existsSync(p));
          if (found) {
            const stat = fs.statSync(found);
            const filename = path.basename(found);
            res.writeHead(200, {
              'Content-Type': 'application/zip',
              'Content-Length': stat.size,
              'Content-Disposition': `attachment; filename="${filename}"`,
            });
            const stream = fs.createReadStream(found);
            stream.pipe(res);
            return;
          }
        }

        // Cashfree Payment Gateway Endpoints
        if (req.url === '/api/payments/cashfree/create-order') {
          return handleCashfreeCreateOrder(req, res);
        } else if (req.url === '/api/payments/cashfree/verify-order') {
          return handleCashfreeVerifyOrder(req, res);
        } else if (req.url === '/api/payments/cashfree/status') {
          return handleCashfreeStatus(req, res);
        } else if (req.url === '/api/payments/cashfree/webhook') {
          return handleCashfreeWebhook(req, res);
        } else if (req.url === '/api/payments/record' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const record = JSON.parse(body || '{}');
              recordPaymentTransaction(record);
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // Error Reporting & Crashlytics Endpoints
        if (req.url === '/api/errors/report' && req.method === 'POST') {
          return handleReportErrorApi(req, res);
        } else if (req.url === '/api/errors/list') {
          return handleListErrorsApi(req, res);
        } else if (req.url === '/api/errors/clear' && req.method === 'POST') {
          return handleClearErrorsApi(req, res);
        }

        // Core Endpoints
        if (req.url === '/api/chat' || req.url?.startsWith('/api/chat?')) {
          handleChatApi(req, res);
        } else if (req.url === '/api/tts' || req.url?.startsWith('/api/tts?')) {
          handleTtsApi(req, res);
        } else if (req.url === '/api/play-billing/verify' || req.url?.startsWith('/api/play-billing/verify?')) {
          handlePlayBillingApi(req, res);
        } else if (req.url === '/api/auth/signup') {
          handleAuthRegister(req as any, res as any);
        } else if (req.url === '/api/auth/signin') {
          handleAuthLogin(req as any, res as any);
        } else if (req.url === '/api/auth/phone') {
          handleAuthPhone(req as any, res as any);
        } else if (req.url === '/api/auth/send-sms-otp') {
          handleSendSmsOtp(req as any, res as any);
        } else if (req.url === '/api/auth/verify-sms-otp') {
          handleVerifySmsOtp(req as any, res as any);
        } else if (req.url === '/api/auth/reset-password') {
          handleAuthResetPassword(req as any, res as any);
        } else if (req.url?.startsWith('/api/admin/metrics')) {
          const urlObj = new URL(req.url, 'http://localhost');
          const requesterEmail = (req.headers['x-admin-email'] as string) || urlObj.searchParams.get('email') || '';
          const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
          if (!isAuthorizedAdmin(requesterEmail, token)) {
            res.statusCode = 403;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Access denied: Admin authorization required' }));
            return;
          }
          const metrics = getAdminMetrics(requesterEmail);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(metrics));
        } else if (req.url === '/api/admin/user-plan' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
              const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
              if (!isAuthorizedAdmin(requesterEmail, token)) {
                res.statusCode = 403;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Access denied: Admin authorization required' }));
                return;
              }
              const success = updateUserPlanByAdmin(
                requesterEmail,
                data.targetUserId || data.userId,
                Boolean(data.isPremium),
                data.planName || data.newPlan || ''
              );
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else if (req.url === '/api/admin/user-status' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
              const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
              if (!isAuthorizedAdmin(requesterEmail, token)) {
                res.statusCode = 403;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Access denied: Admin authorization required' }));
                return;
              }
              const success = updateUserStatusByAdmin(
                requesterEmail,
                data.targetUserId,
                data.status,
                data.reason
              );
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else if (req.url === '/api/admin/user-reset-usage' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
              const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
              if (!isAuthorizedAdmin(requesterEmail, token)) {
                res.statusCode = 403;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Access denied: Admin authorization required' }));
                return;
              }
              const success = resetUserUsageByAdmin(requesterEmail, data.targetUserId);
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else if (req.url === '/api/admin/user-delete' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
              const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
              if (!isAuthorizedAdmin(requesterEmail, token)) {
                res.statusCode = 403;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Access denied: Admin authorization required' }));
                return;
              }
              const success = deleteUserByAdmin(requesterEmail, data.targetUserId);
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else if (req.url === '/api/admin/system-controls' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const requesterEmail = (req.headers['x-admin-email'] as string) || data.adminEmail || '';
              const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
              if (!isAuthorizedAdmin(requesterEmail, token)) {
                res.statusCode = 403;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Access denied: Admin authorization required' }));
                return;
              }
              const success = updateSystemControlsByAdmin(requesterEmail, data.controls || {});
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else if (req.url?.startsWith('/api/admin/export-csv')) {
          const urlObj = new URL(req.url, 'http://localhost');
          const requesterEmail = (req.headers['x-admin-email'] as string) || urlObj.searchParams.get('email') || '';
          const token = (req.headers['authorization'] as string)?.replace(/^Bearer\s+/i, '') || '';
          if (!isAuthorizedAdmin(requesterEmail, token)) {
            res.statusCode = 403;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Access denied' }));
            return;
          }
          const csv = generateExportCsv(requesterEmail);
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', 'attachment; filename="otto_admin_users_export.csv"');
          res.end(csv);
        } else if (req.url === '/api/telemetry/heartbeat' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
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
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ status: 'recorded' }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
        } else if (req.url === '/api/health') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
        } else if (req.url === '/sw.js') {
          const swPath = path.resolve(__dirname, 'public/sw.js');
          if (fs.existsSync(swPath)) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.setHeader('Service-Worker-Allowed', '/');
            res.end(fs.readFileSync(swPath));
            return;
          }
          next();
        } else if (req.url === '/manifest.json' || req.url === '/site.webmanifest') {
          const manifestPath = path.resolve(__dirname, 'public/manifest.json');
          if (fs.existsSync(manifestPath)) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.end(fs.readFileSync(manifestPath));
            return;
          }
          next();
        } else {
          next();
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), apiPlugin()],
    define: {
      'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(
        process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || ''
      ),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
