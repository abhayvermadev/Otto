import { getApiBaseUrl } from './apiConfig.ts';

export interface LaunchCashfreeOptions {
  orderAmount: number;
  orderNote?: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  userPhone?: string;
  planId?: string;
}

export interface CashfreeCheckoutResult {
  success: boolean;
  orderId?: string;
  isPaid?: boolean;
  isMockMode?: boolean;
  orderAmount?: number;
  error?: string;
}

const CASHFREE_SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js';

async function loadCashfreeSdk(): Promise<any | null> {
  if (typeof window === 'undefined') return null;
  if (typeof (window as any).Cashfree === 'function') {
    return (window as any).Cashfree;
  }

  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${CASHFREE_SDK_URL}"]`) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Cashfree SDK')), { once: true });
      setTimeout(() => resolve(), 2500);
      return;
    }

    const script = document.createElement('script');
    script.src = CASHFREE_SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Cashfree payment script.'));
    document.head.appendChild(script);
  });

  return typeof (window as any).Cashfree === 'function' ? (window as any).Cashfree : null;
}

/**
 * Creates, launches, and verifies Cashfree checkout on web
 */
export async function launchCashfreeCheckout(
  options: LaunchCashfreeOptions
): Promise<CashfreeCheckoutResult> {
  const baseUrl = getApiBaseUrl();
  const fallbackOrderId = `cf_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  try {
    // 1. Create real order on backend Cashfree PG
    const createRes = await fetch(`${baseUrl}/api/payments/cashfree/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderAmount: options.orderAmount,
        orderNote: options.orderNote,
        userId: options.userId,
        userEmail: options.userEmail,
        userName: options.userName,
        userPhone: options.userPhone,
        planId: options.planId,
      }),
    });

    const orderData = await createRes.json().catch(() => ({}));

    if (!createRes.ok) {
      if (orderData?.isMockMode || createRes.status === 503) {
        return {
          success: false,
          orderId: fallbackOrderId,
          orderAmount: options.orderAmount,
          isPaid: false,
          isMockMode: true,
          error:
            orderData?.message ||
            'Cashfree Payment Gateway is not configured (missing CASHFREE_APP_ID / CASHFREE_SECRET_KEY).',
        };
      }

      return {
        success: false,
        orderId: fallbackOrderId,
        orderAmount: options.orderAmount,
        isPaid: false,
        isMockMode: false,
        error: orderData?.error || orderData?.message || `Payment initialization failed (HTTP ${createRes.status}).`,
      };
    }

    if (!orderData.paymentSessionId) {
      return {
        success: false,
        orderId: orderData.orderId || fallbackOrderId,
        orderAmount: options.orderAmount,
        isPaid: false,
        error: 'Cashfree did not return a valid payment session ID.',
      };
    }

    // 2. Load Cashfree JS SDK v3 and initialize in matching mode (case-insensitive)
    const CashfreeSDK = await loadCashfreeSdk();
    if (!CashfreeSDK) {
      return {
        success: false,
        orderId: orderData.orderId || fallbackOrderId,
        orderAmount: options.orderAmount,
        isPaid: false,
        error: 'Cashfree checkout script could not be loaded. Please check your internet connection or ad blocker.',
      };
    }

    const mode =
      String(orderData.environment || '').toLowerCase() === 'production' ? 'production' : 'sandbox';
    const cf = CashfreeSDK({ mode });

    // 3. Open modal and wait for completion / dismissal
    const checkoutResult = await cf.checkout({
      paymentSessionId: orderData.paymentSessionId,
      redirectTarget: '_modal',
    });

    if (checkoutResult?.error) {
      return {
        success: false,
        orderId: orderData.orderId,
        orderAmount: options.orderAmount,
        isPaid: false,
        error: checkoutResult.error?.message || 'Payment was cancelled or could not be completed.',
      };
    }

    // 4. Verify actual payment status with Cashfree server-side before unlocking
    const verification = await verifyCashfreeOrderDirect(orderData.orderId);
    if (verification.isPaid) {
      return {
        success: true,
        orderId: orderData.orderId,
        orderAmount: verification.orderAmount || options.orderAmount,
        isPaid: true,
        isMockMode: false,
      };
    }

    return {
      success: false,
      orderId: orderData.orderId,
      orderAmount: options.orderAmount,
      isPaid: false,
      error: 'Payment was not completed. If money was deducted, please refresh in a moment.',
    };
  } catch (err: any) {
    console.warn('Real Cashfree gateway connect attempt:', err);
    return {
      success: false,
      orderId: fallbackOrderId,
      orderAmount: options.orderAmount,
      isPaid: false,
      error: err?.message || 'Unable to connect to Cashfree payment gateway.',
    };
  }
}

/**
 * Verifies an order status with Cashfree and updates the live admin ledger
 */
export async function verifyCashfreeOrderDirect(
  orderId: string
): Promise<{ isPaid: boolean; orderAmount?: number }> {
  if (!orderId) return { isPaid: false };
  const baseUrl = getApiBaseUrl();

  try {
    const res = await fetch(`${baseUrl}/api/payments/cashfree/verify-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });

    if (res.ok) {
      const data = await res.json();
      return {
        isPaid: Boolean(data.isPaid),
        orderAmount: data.orderAmount,
      };
    }
  } catch (err) {
    console.warn('verifyCashfreeOrderDirect error:', err);
  }

  return {
    isPaid: false,
  };
}
