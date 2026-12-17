import React, { useState } from 'react';
import {
  X,
  Check,
  ShieldCheck,
  Fingerprint,
  CreditCard,
  Building2,
  Wallet,
  Smartphone,
  ChevronRight,
  Info,
  Lock,
} from 'lucide-react';
import type { PremiumTierPlan, UserProfile } from '../types/index.ts';
import {
  PLAY_BILLING_CATALOG,
  verifyPlayPurchase,
  type PlayBillingPurchaseResult,
} from '../services/playBillingService.ts';

interface GooglePlayBillingModalProps {
  isOpen: boolean;
  planKey: PremiumTierPlan;
  userProfile: UserProfile;
  onClose: () => void;
  onSuccess: (result: PlayBillingPurchaseResult) => void;
}

type PaymentMethodType = 'upi_gpay' | 'play_balance' | 'card' | 'netbanking';

export const GooglePlayBillingModal: React.FC<GooglePlayBillingModalProps> = ({
  isOpen,
  planKey,
  userProfile,
  onClose,
  onSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('upi_gpay');
  const [customUpiId, setCustomUpiId] = useState('');
  const [isCustomUpi, setIsCustomUpi] = useState(false);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!isOpen) return null;

  const product = PLAY_BILLING_CATALOG[planKey];
  const userEmail = userProfile.email || `${userProfile.firstName ? userProfile.firstName.toLowerCase() : 'user'}@ottocompanion.app`;
  const userInitial = (userProfile.firstName || userEmail).charAt(0).toUpperCase();

  const handleBuy = async () => {
    setStatus('processing');
    setErrorMessage('');

    try {
      // 1. Simulate Google Play In-App Billing processing delay
      await new Promise((resolve) => setTimeout(resolve, 1400));

      // 2. Verify with server endpoint
      const result = await verifyPlayPurchase({
        uid: userProfile.uid,
        productId: product.productId,
        planKey,
        paymentMethodDetails: selectedMethod,
      });

      if (result.success) {
        setConfirmedOrderId(result.orderId);
        setStatus('success');

        // Let the user see the Google Play checkmark before closing
        setTimeout(() => {
          onSuccess(result);
          onClose();
        }, 1600);
      } else {
        throw new Error(result.error || 'Payment could not be completed.');
      }
    } catch (err: any) {
      console.error('Purchase flow error:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Google Play encountered an issue. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md bg-[#FFFFFF] rounded-t-[28px] sm:rounded-3xl border border-[#E0E0E0] shadow-2xl overflow-hidden flex flex-col max-h-[95dvh] text-[#202124] font-['Plus_Jakarta_Sans',sans-serif]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="google-play-title"
      >
        {/* Google Play Brand Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#F1F3F4] bg-[#F8F9FA]">
          <div className="flex items-center gap-2">
            {/* Google Play 4-Color Triangle Logo */}
            <svg
              className="w-5 h-5 shrink-0"
              viewBox="0 0 512 512"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Google Play"
            >
              <path
                d="M48.7 15.6C44.4 20.3 42 27.5 42 37.1V474.9C42 484.5 44.4 491.7 48.7 496.4L51.3 498.8L284.1 266V246L51.3 13.2L48.7 15.6Z"
                fill="#00D3FF"
              />
              <path
                d="M361.6 343.6L284.1 266V246L361.6 168.4L363.3 169.4L454.8 221.4C480.9 236.2 480.9 260.6 454.8 275.5L363.3 287.4L361.6 343.6Z"
                fill="#FFCE00"
              />
              <path
                d="M284.1 266L51.3 498.8C59.9 508.1 74.2 509.3 90.7 499.9L361.6 343.6L284.1 266Z"
                fill="#FF3333"
              />
              <path
                d="M284.1 246L361.6 168.4L90.7 12.1C74.2 2.7 59.9 3.9 51.3 13.2L284.1 246Z"
                fill="#00E676"
              />
            </svg>
            <span id="google-play-title" className="text-sm font-semibold tracking-tight text-[#3C4043]">
              Google Play
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Current Google Account Pill */}
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white border border-[#DADCE0] text-[11px] text-[#5F6368] max-w-[170px] truncate">
              <span className="w-4 h-4 rounded-full bg-[#1A73E8] text-white flex items-center justify-center text-[9px] font-bold shrink-0">
                {userInitial}
              </span>
              <span className="truncate">{userEmail}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={status === 'processing'}
              className="p-1.5 rounded-full text-[#5F6368] hover:bg-[#E8EAED] transition-colors cursor-pointer disabled:opacity-40"
              aria-label="Close Google Play"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 py-4 space-y-4">
          {/* App & Product Card */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#EBDDC8] to-[#8C7355] flex items-center justify-center text-white shadow-xs shrink-0 font-bold text-lg">
              🪷
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] text-[#5F6368] font-medium truncate">
                Otto • Mental Companion & AI Guide
              </div>
              <h3 className="text-sm font-bold text-[#202124] leading-snug">
                {product.title}
              </h3>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-base font-extrabold text-[#202124]">
                  {product.priceDisplay}
                </span>
                <span className="text-[11px] text-[#5F6368]">
                  {product.type === 'subs' ? '+ taxes' : 'one-time'}
                </span>
              </div>
            </div>
          </div>

          {/* Included Features Pill Bar */}
          <div className="text-xs text-[#5F6368] bg-[#F1F3F4] px-3 py-2 rounded-xl flex items-center justify-between">
            <span>Includes:</span>
            <span className="font-semibold text-[#202124]">
              {product.voiceNotesIncluded} Voice Notes &bull; Safe Circle &bull; Deep Insights
            </span>
          </div>

          {/* Payment Methods Section (Standard Google Play India Options) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#3C4043] uppercase tracking-wider">
                Payment Method (Google Play)
              </label>
              <span className="text-[10px] text-[#1A73E8] font-medium flex items-center gap-0.5">
                <ShieldCheck className="w-3 h-3" /> Protected
              </span>
            </div>

            <div className="space-y-1.5">
              {/* Option 1: UPI / Google Pay */}
              <button
                type="button"
                onClick={() => {
                  setSelectedMethod('upi_gpay');
                  setIsCustomUpi(false);
                }}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'upi_gpay'
                    ? 'border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]'
                    : 'border-[#DADCE0] bg-white text-[#3C4043] hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#DADCE0] flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4 text-[#1A73E8]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                      UPI / Google Pay
                      <span className="text-[9px] font-bold px-1.5 py-0.2 bg-[#00875A]/15 text-[#00875A] rounded">
                        Fastest
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5F6368]">
                      GPay, PhonePe, Paytm or VPA
                    </div>
                  </div>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedMethod === 'upi_gpay'
                      ? 'border-[#1A73E8] bg-[#1A73E8]'
                      : 'border-[#5F6368]'
                  }`}
                >
                  {selectedMethod === 'upi_gpay' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
              </button>

              {/* Expand UPI input if selected */}
              {selectedMethod === 'upi_gpay' && (
                <div className="p-2.5 bg-[#F8F9FA] rounded-xl border border-[#E8EAED] text-xs space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#5F6368]">Linked Google Account UPI:</span>
                    <span className="font-semibold text-[#202124]">
                      {userEmail.split('@')[0]}@okaxis
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCustomUpi(!isCustomUpi)}
                      className="text-[11px] text-[#1A73E8] hover:underline font-medium cursor-pointer"
                    >
                      {isCustomUpi ? 'Use default Google Pay VPA' : '+ Use another UPI ID / VPA'}
                    </button>
                  </div>
                  {isCustomUpi && (
                    <input
                      type="text"
                      placeholder="e.g. yourname@oksbi"
                      value={customUpiId}
                      onChange={(e) => setCustomUpiId(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#DADCE0] bg-white text-xs focus:outline-hidden focus:border-[#1A73E8]"
                    />
                  )}
                </div>
              )}

              {/* Option 2: Google Play Balance */}
              <button
                type="button"
                onClick={() => setSelectedMethod('play_balance')}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'play_balance'
                    ? 'border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]'
                    : 'border-[#DADCE0] bg-white text-[#3C4043] hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#DADCE0] flex items-center justify-center shrink-0">
                    <Wallet className="w-4 h-4 text-[#34A853]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#202124]">
                      Google Play Balance
                    </div>
                    <div className="text-[11px] text-[#5F6368]">
                      Current balance: ₹350.00
                    </div>
                  </div>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedMethod === 'play_balance'
                      ? 'border-[#1A73E8] bg-[#1A73E8]'
                      : 'border-[#5F6368]'
                  }`}
                >
                  {selectedMethod === 'play_balance' && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>
              </button>

              {/* Option 3: Credit / Debit Card */}
              <button
                type="button"
                onClick={() => setSelectedMethod('card')}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'card'
                    ? 'border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]'
                    : 'border-[#DADCE0] bg-white text-[#3C4043] hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#DADCE0] flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4 text-[#EA4335]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#202124]">
                      Debit or Credit Card
                    </div>
                    <div className="text-[11px] text-[#5F6368]">
                      Mastercard &bull;&bull;&bull;&bull; 4021
                    </div>
                  </div>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedMethod === 'card'
                      ? 'border-[#1A73E8] bg-[#1A73E8]'
                      : 'border-[#5F6368]'
                  }`}
                >
                  {selectedMethod === 'card' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
              </button>

              {/* Option 4: Net Banking */}
              <button
                type="button"
                onClick={() => setSelectedMethod('netbanking')}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'netbanking'
                    ? 'border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]'
                    : 'border-[#DADCE0] bg-white text-[#3C4043] hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#DADCE0] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-[#FBBC04]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#202124]">
                      Net Banking
                    </div>
                    <div className="text-[11px] text-[#5F6368]">
                      HDFC, SBI, ICICI, Axis & others
                    </div>
                  </div>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedMethod === 'netbanking'
                      ? 'border-[#1A73E8] bg-[#1A73E8]'
                      : 'border-[#5F6368]'
                  }`}
                >
                  {selectedMethod === 'netbanking' && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Legal / Policy Disclosure */}
          <div className="p-3 bg-[#F8F9FA] rounded-xl border border-[#E8EAED] text-[11px] text-[#5F6368] space-y-1">
            <p>
              {product.type === 'subs' ? (
                <>
                  By tapping <strong>1-Tap Buy</strong>, you agree to the{' '}
                  <span className="text-[#1A73E8]">Google Play Terms of Service</span>. Your
                  subscription automatically renews unless cancelled before the end of the billing
                  period in Subscriptions on Google Play.
                </>
              ) : (
                <>
                  By tapping <strong>1-Tap Buy</strong>, you agree to the{' '}
                  <span className="text-[#1A73E8]">Google Play Terms of Service</span>. This is a
                  one-time non-renewing digital pass.
                </>
              )}
            </p>
            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-[#70757A]">
              <Lock className="w-3 h-3 text-[#34A853]" />
              <span>Budget and transaction secured with Google Play authentication.</span>
            </div>
          </div>

          {/* Error Banner */}
          {status === 'error' && (
            <div className="p-3 bg-[#FCE8E6] border border-[#F5C2C7] rounded-xl text-xs text-[#C5221F] flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Action Button Footer */}
        <div className="p-4 bg-white border-t border-[#E8EAED]">
          {status === 'success' ? (
            <div className="py-2 flex flex-col items-center justify-center gap-1.5 text-center animate-in zoom-in-95 duration-200">
              <div className="w-10 h-10 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center font-bold">
                <Check className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-[#137333]">
                Payment successful!
              </div>
              <p className="text-[11px] text-[#5F6368]">
                Order {confirmedOrderId} &bull; Activating Otto Plus...
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleBuy}
                disabled={status === 'processing'}
                className="w-full py-3 px-4 rounded-xl bg-[#00875A] hover:bg-[#00704A] active:bg-[#005E3E] text-white font-semibold text-sm transition-all cursor-pointer shadow-xs disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {status === 'processing' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Contacting Google Play...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-4 h-4" />
                    <span>
                      {product.type === 'subs' ? 'Subscribe' : '1-Tap Buy'} &bull; {product.priceDisplay}
                    </span>
                  </>
                )}
              </button>
              <div className="text-center">
                <span className="text-[10px] text-[#70757A]">
                  Secured by Google Play Billing
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
