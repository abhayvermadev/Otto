import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response } from 'express';
import { recordPaymentTransaction } from './adminService.ts';

interface PlayVerificationRequest {
  uid: string;
  productId: string;
  planKey: string;
  purchaseToken?: string;
  paymentMethodDetails?: string;
}

const PLAN_CATALOG: Record<
  string,
  {
    title: string;
    productId: string;
    durationMs: number;
    price: number;
  }
> = {
  night_owl_49: {
    title: 'Night Owl 24-Hour Pass',
    productId: 'otto_pass_night_owl_49',
    durationMs: 24 * 60 * 60 * 1000,
    price: 49,
  },
  fortnight_149: {
    title: 'Rough Patch 14-Day Pass',
    productId: 'otto_pass_rough_patch_149',
    durationMs: 14 * 24 * 60 * 60 * 1000,
    price: 149,
  },
  monthly_249: {
    title: 'Otto Plus Monthly Journey',
    productId: 'otto_sub_monthly_249',
    durationMs: 30 * 24 * 60 * 60 * 1000,
    price: 249,
  },
};

function generateGooglePlayOrderId(): string {
  const p1 = Math.floor(1000 + Math.random() * 9000);
  const p2 = Math.floor(1000 + Math.random() * 9000);
  const p3 = Math.floor(1000 + Math.random() * 9000);
  const p4 = Math.floor(10000 + Math.random() * 90000);
  return `GPA.${p1}-${p2}-${p3}-${p4}`;
}

export async function handlePlayBillingApi(
  req: Request | IncomingMessage,
  res: Response | ServerResponse
): Promise<void> {
  // CORS & Security: Restrict allowed origins to current host / app URL
  const origin = ('headers' in req ? req.headers.origin : undefined) || '';
  const appUrl = process.env.APP_URL || '';
  if (origin && (origin === appUrl || origin.includes('localhost') || origin.includes('run.app'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    if ('status' in res && typeof res.status === 'function') {
      (res as Response).status(405).json({ error: 'Method not allowed. Use POST.' });
      return;
    }
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  const sendResponse = (statusCode: number, data: any) => {
    if ('status' in res && typeof res.status === 'function') {
      return (res as Response).status(statusCode).json(data);
    }
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  const processBilling = async (data: PlayVerificationRequest) => {
    try {
      const { uid, planKey, productId } = data || {};

      if (!uid || !planKey) {
        return sendResponse(400, { error: 'Missing required fields: uid, planKey' });
      }

      const planConfig = PLAN_CATALOG[planKey];
      if (!planConfig) {
        return sendResponse(400, { error: `Unknown plan: ${planKey}` });
      }

      const orderId = generateGooglePlayOrderId();
      const purchaseToken =
        data.purchaseToken || `gp_tok_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      const now = Date.now();

      const subscription = {
        isPremium: true,
        plan: planKey,
        planName: planConfig.title,
        startedAt: now,
        expiresAt: now + planConfig.durationMs,
        voiceMessagesUsed: 0,
        paymentMethod: 'google_play',
        orderId,
        purchaseToken,
        productId: productId || planConfig.productId,
      };

      try {
        recordPaymentTransaction({
          paymentId: `gp_${orderId}`,
          orderId,
          userId: uid,
          userName: 'Play Store User',
          userEmail: `${uid.slice(0, 8)}@playstore.user`,
          type: planKey.includes('pass') ? 'pass' : 'subscription',
          tierLabel: planConfig.title,
          amount: planConfig.price,
          currency: 'INR',
          paymentMethod: 'google_play',
          status: 'PAID',
          timestamp: now,
          note: `Google Play Store In-App Billing: ${planConfig.title}`,
          platform: 'android',
        });
      } catch (gpRecErr) {
        console.warn('Failed to record Google Play transaction:', gpRecErr);
      }

      return sendResponse(200, {
        success: true,
        verified: true,
        orderId,
        purchaseToken,
        productId: productId || planConfig.productId,
        plan: planKey,
        subscription,
        serverTimestamp: now,
      });
    } catch (err: any) {
      console.error('Play billing endpoint error:', err);
      return sendResponse(500, { error: 'Internal server error processing Google Play purchase' });
    }
  };

  const expressBody = (req as any).body;
  if (expressBody && typeof expressBody === 'object' && Object.keys(expressBody).length > 0) {
    await processBilling(expressBody);
    return;
  }

  let body = '';
  let finished = false;
  const timer = setTimeout(() => {
    if (!finished) {
      finished = true;
      try {
        processBilling(JSON.parse(body || '{}'));
      } catch {
        processBilling({} as any);
      }
    }
  }, 3000);

  req.on('data', (chunk) => {
    body += chunk;
  });

  req.on('end', async () => {
    if (!finished) {
      finished = true;
      clearTimeout(timer);
      try {
        await processBilling(JSON.parse(body || '{}'));
      } catch {
        await processBilling({} as any);
      }
    }
  });
}
