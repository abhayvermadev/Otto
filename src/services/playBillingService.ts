import { getApiBaseUrl } from './apiConfig';
import type { PremiumTierPlan, PremiumSubscription } from '../types/index.ts';

export interface PlayBillingProduct {
  productId: string;
  title: string;
  price: number;
  priceDisplay?: string;
  currency: string;
  periodText: string;
  type?: 'pass' | 'subscription' | 'subs';
  voiceNotesIncluded?: number;
}

export const PLAY_BILLING_CATALOG: Record<PremiumTierPlan, PlayBillingProduct> = {
  night_owl_49: {
    productId: 'otto_pass_night_owl_49',
    title: 'Night Owl 24-Hour Pass',
    price: 49,
    priceDisplay: '₹49',
    currency: 'INR',
    periodText: '24 Hours',
    type: 'pass',
    voiceNotesIncluded: 3,
  },
  fortnight_149: {
    productId: 'otto_pass_rough_patch_149',
    title: 'Rough Patch 14-Day Pass',
    price: 149,
    priceDisplay: '₹149',
    currency: 'INR',
    periodText: '14 Days',
    type: 'pass',
    voiceNotesIncluded: 10,
  },
  monthly_249: {
    productId: 'otto_sub_monthly_249',
    title: 'Otto Plus Monthly Journey',
    price: 249,
    priceDisplay: '₹249',
    currency: 'INR',
    periodText: '1 Month',
    type: 'subscription',
    voiceNotesIncluded: 20,
  },
};

export interface PlayBillingPurchaseResult {
  success: boolean;
  orderId: string;
  productId: string;
  planKey: PremiumTierPlan;
  plan: PremiumTierPlan;
  subscription?: PremiumSubscription;
  purchaseToken?: string;
  error?: string;
}

export async function verifyPlayPurchase(params: {
  uid: string;
  productId: string;
  planKey: PremiumTierPlan;
  paymentMethodDetails?: string;
}): Promise<PlayBillingPurchaseResult> {
  const durationMs =
    params.planKey === 'night_owl_49'
      ? 24 * 60 * 60 * 1000
      : params.planKey === 'fortnight_149'
      ? 14 * 24 * 60 * 60 * 1000
      : 30 * 24 * 60 * 60 * 1000;

  const now = Date.now();
  const sub: PremiumSubscription = {
    isPremium: true,
    plan: params.planKey,
    status: 'active',
    expiresAt: now + durationMs,
    startedAt: now,
    orderId: `GPA.${now}`,
    productId: params.productId,
    paymentMethod: 'google_play',
  };

  try {
    const res = await fetch(`${getApiBaseUrl()}/api/play-billing/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (res.ok) {
      const data = await res.json();
      const orderId = data.orderId || `GPA.${now}`;
      return {
        success: true,
        orderId,
        productId: params.productId,
        planKey: params.planKey,
        plan: params.planKey,
        subscription: { ...sub, orderId },
        purchaseToken: data.purchaseToken,
      };
    }
  } catch (err) {
    console.warn('Network error during verifyPlayPurchase:', err);
  }

  return {
    success: false,
    orderId: '',
    productId: params.productId,
    planKey: params.planKey,
    plan: params.planKey,
    error: 'Google Play purchase verification failed.',
  };
}
