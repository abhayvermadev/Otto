import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import { recordPaymentTransaction } from './adminService.ts';

dotenv.config();

// Cashfree Payment Gateway API endpoints
const CASHFREE_PROD_URL = 'https://api.cashfree.com/pg';
const CASHFREE_SANDBOX_URL = 'https://sandbox.cashfree.com/pg';
const CASHFREE_API_VERSION = '2023-08-01';

interface CreateOrderRequestBody {
  orderAmount: number;
  orderCurrency?: string;
  orderNote?: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  userPhone?: string;
  planId?: string;
}

export function getCashfreeConfig() {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  const envRaw = (process.env.CASHFREE_ENV || 'PRODUCTION').toUpperCase().trim();
  const isProduction = envRaw === 'PRODUCTION' || envRaw === 'PROD';
  const baseUrl = isProduction ? CASHFREE_PROD_URL : CASHFREE_SANDBOX_URL;
  const isConfigured = Boolean(appId && secretKey);

  return {
    appId,
    secretKey,
    environment: isProduction ? 'PRODUCTION' : 'TEST',
    baseUrl,
    isConfigured,
  };
}

function sendResponse(res: ServerResponse | Response, statusCode: number, data: any) {
  if ('status' in res && typeof (res as Response).status === 'function') {
    return (res as Response).status(statusCode).json(data);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function parseRequestBody(req: IncomingMessage | Request): Promise<any> {
  const expressBody = (req as any).body;
  if (expressBody && typeof expressBody === 'object' && Object.keys(expressBody).length > 0) {
    return Promise.resolve(expressBody);
  }

  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => {
      resolve({});
    });
  });
}

function sanitizePhoneNumber(phone?: string): string {
  if (!phone) return '9876543210';
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return '9876543210';
}

/**
 * Handles order creation with Cashfree PG
 * POST /api/payments/cashfree/create-order
 */
export async function handleCashfreeCreateOrder(
  req: IncomingMessage | Request,
  res: ServerResponse | Response
) {
  try {
    const config = getCashfreeConfig();
    const body: CreateOrderRequestBody = await parseRequestBody(req);

    const amount = Number(body.orderAmount);
    if (!amount || isNaN(amount) || amount <= 0) {
      return sendResponse(res, 400, {
        error: 'Invalid orderAmount. Amount must be greater than 0 INR.',
      });
    }

    if (!config.isConfigured) {
      return sendResponse(res, 503, {
        error: 'Cashfree credentials not configured',
        message: 'Please set CASHFREE_APP_ID and CASHFREE_SECRET_KEY in your environment to process live payments.',
        isMockMode: true,
      });
    }

    // Generate unique order ID (alphanumeric, max 45 chars)
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    const orderId = `otto_${timestamp}_${randomSuffix}`.slice(0, 45);

    const customerId = (body.userId || `cust_${timestamp}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 45);
    const customerPhone = sanitizePhoneNumber(body.userPhone);
    const rawEmail = (body.userEmail || '').trim();
    const isValidPublicEmail =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(rawEmail) &&
      !rawEmail.endsWith('.local') &&
      !rawEmail.includes('@phone.');
    const customerEmail = isValidPublicEmail ? rawEmail : 'support@meetotto.in';
    const customerName = (body.userName || 'OttO Supporter').slice(0, 100);

    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || 'localhost:3000';
    const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
    const origin = (req.headers.origin as string) || `${proto}://${host}`;
    const returnUrl = (body as any).returnUrl || `${origin}/?cf_order_id={order_id}`;

    const cashfreePayload = {
      order_id: orderId,
      order_amount: Math.round(amount * 100) / 100,
      order_currency: body.orderCurrency || 'INR',
      customer_details: {
        customer_id: customerId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      },
      order_meta: {
        return_url: returnUrl,
      },
      order_note: (body.orderNote || `OttO Pass / Support - ${orderId}`).slice(0, 200),
    };

    const response = await fetch(`${config.baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'x-client-id': config.appId,
        'x-client-secret': config.secretKey,
        'x-api-version': CASHFREE_API_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cashfreePayload),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Cashfree order creation error:', responseData);
      return sendResponse(res, response.status, {
        error: responseData.message || 'Failed to create order on Cashfree',
        details: responseData,
      });
    }

    return sendResponse(res, 200, {
      success: true,
      orderId: responseData.order_id,
      paymentSessionId: responseData.payment_session_id,
      orderAmount: responseData.order_amount,
      orderCurrency: responseData.order_currency,
      environment: config.environment === 'PRODUCTION' ? 'production' : 'sandbox',
    });
  } catch (error: any) {
    console.error('Unexpected error in handleCashfreeCreateOrder:', error);
    return sendResponse(res, 500, {
      error: 'Internal server error while initializing payment',
      message: error?.message || String(error),
    });
  }
}

/**
 * Handles payment verification with Cashfree PG
 * POST /api/payments/cashfree/verify-order
 */
export async function handleCashfreeVerifyOrder(
  req: IncomingMessage | Request,
  res: ServerResponse | Response
) {
  try {
    const config = getCashfreeConfig();
    const body = await parseRequestBody(req);
    const orderId = body.orderId;

    if (!orderId) {
      return sendResponse(res, 400, { error: 'orderId is required for verification' });
    }

    if (!config.isConfigured) {
      return sendResponse(res, 503, { error: 'Cashfree credentials not configured' });
    }

    const response = await fetch(`${config.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
      method: 'GET',
      headers: {
        'x-client-id': config.appId,
        'x-client-secret': config.secretKey,
        'x-api-version': CASHFREE_API_VERSION,
        'Content-Type': 'application/json',
      },
    });

    const orderData = await response.json();

    if (!response.ok) {
      console.error('Cashfree order verification error:', orderData);
      return sendResponse(res, response.status, {
        error: orderData.message || 'Failed to verify order on Cashfree',
      });
    }

    const isPaid = orderData.order_status === 'PAID';

    if (isPaid) {
      try {
        const customer = orderData.customer_details || {};
        const note = orderData.order_note || '';
        const isSupport = note.toLowerCase().includes('support') || !note.toLowerCase().includes('pass');
        const isPass = note.toLowerCase().includes('pass') || note.toLowerCase().includes('premium');

        recordPaymentTransaction({
          paymentId: `cf_${orderData.order_id}`,
          orderId: orderData.order_id,
          userId: customer.customer_id || 'anonymous_supporter',
          userName: customer.customer_name || 'Supporter',
          userEmail: customer.customer_email || 'supporter@meetotto.in',
          userPhone: customer.customer_phone || '',
          type: isSupport ? 'support' : isPass ? 'pass' : 'subscription',
          tierLabel: note || 'OttO Support Contribution',
          amount: Number(orderData.order_amount) || 0,
          currency: orderData.order_currency || 'INR',
          paymentMethod: 'cashfree_upi',
          status: 'PAID',
          timestamp: Date.now(),
          note: note,
          platform: 'web',
        });
      } catch (recErr) {
        console.warn('Failed to record payment transaction in admin store:', recErr);
      }
    }

    return sendResponse(res, 200, {
      success: true,
      orderId: orderData.order_id,
      orderStatus: orderData.order_status,
      orderAmount: orderData.order_amount,
      isPaid,
      paymentDetails: orderData,
    });
  } catch (error: any) {
    console.error('Unexpected error in handleCashfreeVerifyOrder:', error);
    return sendResponse(res, 500, {
      error: 'Internal server error while verifying payment',
      message: error?.message || String(error),
    });
  }
}

/**
 * Status diagnostic endpoint
 * GET /api/payments/cashfree/status
 */
export function handleCashfreeStatus(
  _req: IncomingMessage | Request,
  res: ServerResponse | Response
) {
  const config = getCashfreeConfig();
  return sendResponse(res, 200, {
    isConfigured: config.isConfigured,
    environment: config.environment,
    hasAppId: Boolean(config.appId),
    hasSecretKey: Boolean(config.secretKey),
  });
}

/**
 * Webhook handler for Cashfree PG async notifications
 * POST /api/payments/cashfree/webhook
 */
export function handleCashfreeWebhook(
  _req: IncomingMessage | Request,
  res: ServerResponse | Response
) {
  return sendResponse(res, 200, {
    status: 'received',
  });
}
