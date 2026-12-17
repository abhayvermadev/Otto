import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Check,
  Volume2,
  Users,
  Mic,
  Brain,
  ShieldCheck,
  Moon,
  Clock,
  Calendar,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import type { PremiumTierPlan, PremiumSubscription, UserProfile } from '../types/index.ts';
import { GooglePlayBillingModal } from './GooglePlayBillingModal.tsx';
import type { PlayBillingPurchaseResult } from '../services/playBillingService.ts';
import { isCapacitorNative } from '../services/apiConfig.ts';
import { launchCashfreeCheckout } from '../services/cashfreeService.ts';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlan: (plan: PremiumTierPlan, customSub?: PremiumSubscription) => Promise<void>;
  currentSubscription?: PremiumSubscription;
  userProfile: UserProfile;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  onClose,
  onSelectPlan,
  currentSubscription,
  userProfile,
}) => {
  const [selectedTier, setSelectedTier] = useState<PremiumTierPlan>('monthly_249');
  const [showPlayBillingSheet, setShowPlayBillingSheet] = useState(false);
  const [showWebDirectCheckout, setShowWebDirectCheckout] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const [webCheckoutError, setWebCheckoutError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isAndroidApp = isCapacitorNative();
  const isCurrentPlanActive = currentSubscription?.isPremium;

  const handleCheckoutClick = () => {
    setWebCheckoutError(null);
    if (isAndroidApp) {
      // In Android App: Strictly use Google Play In-App Billing to follow Google Play guidelines
      setShowPlayBillingSheet(true);
    } else {
      // On Web: Accept direct payments (UPI / Cashfree / Cards)
      setShowWebDirectCheckout(true);
    }
  };

  const handlePlayBillingSuccess = async (result: PlayBillingPurchaseResult) => {
    setIsUpgrading(true);
    try {
      await onSelectPlan(result.plan, result.subscription);
      setUpgradeSuccess(true);
      setShowPlayBillingSheet(false);
      setTimeout(() => {
        setUpgradeSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Upgrade activation error:', err);
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleWebDirectSuccess = async () => {
    setIsUpgrading(true);
    try {
      const now = Date.now();
      const expiresAt =
        selectedTier === 'night_owl_49'
          ? now + 24 * 60 * 60 * 1000
          : selectedTier === 'fortnight_149'
          ? now + 14 * 24 * 60 * 60 * 1000
          : now + 30 * 24 * 60 * 60 * 1000;

      const sub: PremiumSubscription = {
        isPremium: true,
        plan: selectedTier,
        expiresAt,
        status: 'active',
        voiceMessagesLimit:
          selectedTier === 'night_owl_49' ? 3 : selectedTier === 'fortnight_149' ? 10 : 20,
        voiceMessagesUsed: 0,
      };

      await onSelectPlan(selectedTier, sub);
      setUpgradeSuccess(true);
      setShowWebDirectCheckout(false);
      setTimeout(() => {
        setUpgradeSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Web upgrade activation error:', err);
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleLaunchCashfreeWebPay = async () => {
    setWebCheckoutError(null);
    setIsUpgrading(true);
    try {
      const amount =
        selectedTier === 'night_owl_49' ? 49 : selectedTier === 'fortnight_149' ? 149 : 249;

      const result = await launchCashfreeCheckout({
        orderAmount: amount,
        orderNote: `OttO Pass - ${selectedTier}`,
        userId: userProfile.uid,
        userEmail: userProfile.email,
        userName: userProfile.firstName,
        planId: selectedTier,
      });

      if (result.success && result.isPaid) {
        await handleWebDirectSuccess();
      } else {
        setWebCheckoutError(
          result.error ||
            'Unable to start Cashfree checkout right now. Please check Cashfree credentials or try again.'
        );
      }
    } catch (err: any) {
      console.error('Cashfree web checkout error:', err);
      setWebCheckoutError(err?.message || 'Cashfree checkout failed. Please try again.');
    } finally {
      setIsUpgrading(false);
    }
  };

  const getAmountString = () => {
    switch (selectedTier) {
      case 'night_owl_49':
        return '₹49 (24 Hours)';
      case 'fortnight_149':
        return '₹149 (14 Days)';
      case 'monthly_249':
        return '₹249 (30 Days)';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="relative w-full max-w-lg bg-[#FAF8F5] rounded-3xl border border-[#E8E1D5] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header Banner */}
        <div className="relative bg-gradient-to-b from-[#F3ECE0] to-[#FAF8F5] px-6 pt-6 pb-4 border-b border-[#EDE5D8]">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-[#7A6D5E] hover:text-[#2C241B] hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-[#EBDDC8] text-[#59442C] uppercase">
              <Sparkles className="w-3 h-3 text-[#A87938]" /> OttO Premium
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#231E19] tracking-tight">
            Give your mind room to breathe
          </h2>
          <p className="text-xs sm:text-sm text-[#736657] mt-1 font-['Newsreader',serif] italic">
            &ldquo;Unlimited text chat is always free. OttO Premium unlocks calming soundscapes, voice notes, and deep emotional memory.&rdquo;
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          {/* Plan Selection Cards */}
          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-[#5A4E40] uppercase tracking-wider block">
              Choose your OttO Pass
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Option 1: 24-Hour OttO Pass (Night Owl) */}
              <button
                type="button"
                onClick={() => setSelectedTier('night_owl_49')}
                className={`relative p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedTier === 'night_owl_49'
                    ? 'border-[#2D261F] bg-[#2D261F] text-white shadow-md'
                    : 'border-[#E5DDD0] bg-white text-[#2C241B] hover:border-[#D4C8B8]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Moon
                      className={`w-4 h-4 ${
                        selectedTier === 'night_owl_49' ? 'text-[#E5D2B8]' : 'text-[#8C755B]'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                        selectedTier === 'night_owl_49'
                          ? 'bg-white/15 text-[#F5EDE1]'
                          : 'bg-[#F4ECE1] text-[#6E5A44]'
                      }`}
                    >
                      24 Hours
                    </span>
                  </div>
                  <div className="font-bold text-sm">24-Hour Pass</div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      selectedTier === 'night_owl_49' ? 'text-stone-300' : 'text-[#7D7264]'
                    }`}
                  >
                    Night Owl • 3 voice notes
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-current/10">
                  <span className="text-base font-bold">₹49</span>
                  <span className="text-[10px] opacity-75"> / 1 day</span>
                </div>
              </button>

              {/* Option 2: 14-Day OttO Pass (Rough Patch) */}
              <button
                type="button"
                onClick={() => setSelectedTier('fortnight_149')}
                className={`relative p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedTier === 'fortnight_149'
                    ? 'border-[#2D261F] bg-[#2D261F] text-white shadow-md'
                    : 'border-[#E5DDD0] bg-white text-[#2C241B] hover:border-[#D4C8B8]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Clock
                      className={`w-4 h-4 ${
                        selectedTier === 'fortnight_149' ? 'text-[#E5D2B8]' : 'text-[#8C755B]'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                        selectedTier === 'fortnight_149'
                          ? 'bg-white/15 text-[#F5EDE1]'
                          : 'bg-[#F4ECE1] text-[#6E5A44]'
                      }`}
                    >
                      14 Days
                    </span>
                  </div>
                  <div className="font-bold text-sm">14-Day Pass</div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      selectedTier === 'fortnight_149' ? 'text-stone-300' : 'text-[#7D7264]'
                    }`}
                  >
                    Rough Patch • 10 voice notes
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-current/10">
                  <span className="text-base font-bold">₹149</span>
                  <span className="text-[10px] opacity-75"> / 2 wks</span>
                </div>
              </button>

              {/* Option 3: 30-Day OttO Premium */}
              <button
                type="button"
                onClick={() => setSelectedTier('monthly_249')}
                className={`relative p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedTier === 'monthly_249'
                    ? 'border-[#2D261F] bg-[#2D261F] text-white shadow-md ring-2 ring-[#CDBAA0]'
                    : 'border-[#E5DDD0] bg-white text-[#2C241B] hover:border-[#D4C8B8]'
                }`}
              >
                <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wide uppercase bg-[#DDBF94] text-[#332617] shadow-2xs">
                  Best Value
                </span>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Calendar
                      className={`w-4 h-4 ${
                        selectedTier === 'monthly_249' ? 'text-[#E5D2B8]' : 'text-[#8C755B]'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                        selectedTier === 'monthly_249'
                          ? 'bg-white/15 text-[#F5EDE1]'
                          : 'bg-[#F4ECE1] text-[#6E5A44]'
                      }`}
                    >
                      30 Days
                    </span>
                  </div>
                  <div className="font-bold text-sm">OttO Premium</div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      selectedTier === 'monthly_249' ? 'text-stone-300' : 'text-[#7D7264]'
                    }`}
                  >
                    Monthly • 20 voice notes
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-current/10">
                  <span className="text-base font-bold">₹249</span>
                  <span className="text-[10px] opacity-75"> / mo</span>
                </div>
              </button>
            </div>
          </div>

          {/* Feature Matrix / Comparison */}
          <div className="bg-white p-4 rounded-2xl border border-[#EFE8DC] space-y-3">
            <h4 className="text-xs font-semibold text-[#4A3F33] uppercase tracking-wide">
              Included in OttO Premium
            </h4>

            <div className="space-y-2.5 text-xs text-[#3E342A]">
              <div className="flex items-start gap-2.5">
                <Volume2 className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Soothing Voice Messages</p>
                  <p className="text-[11px] text-[#786D60]">
                    Warm, lifelike voice replies from OttO when reading text feels too heavy.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Brain className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Deep Memory &amp; Continuous Context</p>
                  <p className="text-[11px] text-[#786D60]">
                    Extended contextual memory of past stressors and tools that helped you ground.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Free Tier Reminder */}
          <div className="bg-[#FAF4EA] p-3 rounded-xl border border-[#EBDDC8] flex items-center gap-2.5 text-xs text-[#635340]">
            <ShieldCheck className="w-4 h-4 text-[#557A46] shrink-0" />
            <span>
              <strong>Forever Free:</strong> Unlimited text chat, core memory, and 24/7 crisis safety support.
            </span>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#E8E1D5] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[#7A6E61]">Total Amount</div>
            <div className="text-lg sm:text-xl font-bold text-[#231E19]">
              {getAmountString()}
            </div>
            <div className="text-[10px] text-[#00875A] font-medium flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3 h-3" />
              <span>
                {isAndroidApp
                  ? 'Google Play In-App Billing (Play Store Policy)'
                  : 'Direct Web Payment (Secure UPI / Cards)'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckoutClick}
            disabled={isUpgrading}
            className="px-5 py-2.5 rounded-xl bg-[#00875A] text-white hover:bg-[#00704A] active:scale-98 font-semibold text-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 shadow-sm"
          >
            {isUpgrading ? (
              <span>Activating pass...</span>
            ) : upgradeSuccess ? (
              <span className="flex items-center gap-1 text-white">
                <Check className="w-4 h-4" /> Welcome to OttO Premium!
              </span>
            ) : isAndroidApp ? (
              <span className="flex items-center gap-2">
                {/* Google Play small icon */}
                <svg className="w-4 h-4" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M48.7 15.6C44.4 20.3 42 27.5 42 37.1V474.9C42 484.5 44.4 491.7 48.7 496.4L51.3 498.8L284.1 266V246L51.3 13.2L48.7 15.6Z" fill="#00D3FF" />
                  <path d="M361.6 343.6L284.1 266V246L361.6 168.4L363.3 169.4L454.8 221.4C480.9 236.2 480.9 260.6 454.8 275.5L363.3 287.4L361.6 343.6Z" fill="#FFCE00" />
                  <path d="M284.1 266L51.3 498.8C59.9 508.1 74.2 509.3 90.7 499.9L361.6 343.6L284.1 266Z" fill="#FF3333" />
                  <path d="M284.1 246L361.6 168.4L90.7 12.1C74.2 2.7 59.9 3.9 51.3 13.2L284.1 246Z" fill="#00E676" />
                </svg>
                <span>{isCurrentPlanActive ? 'Renew on Google Play' : 'Continue with Google Play'}</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>Pay Directly (UPI / Card)</span>
              </span>
            )}
          </button>
        </div>

        {/* Google Play In-App Purchase Modal (For Android App) */}
        {isAndroidApp && (
          <GooglePlayBillingModal
            isOpen={showPlayBillingSheet}
            planKey={selectedTier}
            userProfile={userProfile}
            onClose={() => setShowPlayBillingSheet(false)}
            onSuccess={handlePlayBillingSuccess}
          />
        )}

        {/* Direct Web Checkout Modal (For Web & PWA Users) */}
        {!isAndroidApp && showWebDirectCheckout && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setShowWebDirectCheckout(false)}
          >
            <div
              className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-[#E8E1D5] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-600">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#231E19]">Web Direct Checkout</h3>
                    <p className="text-[11px] text-[#7A6E61]">UPI / GPay / NetBanking / Cards</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWebDirectCheckout(false)}
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 text-gray-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EBE3D5] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#6E5A44]">Selected Pass:</span>
                  <span className="font-bold text-[#2C241D]">{getAmountString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#6E5A44]">Method:</span>
                  <span className="font-bold text-emerald-600">Direct Web Gateway</span>
                </div>
              </div>

              <p className="text-xs text-[#635340] leading-relaxed">
                Direct web checkout uses 256-bit encryption. Tap below to confirm and activate your <strong>OttO Pass</strong> immediately.
              </p>

              {webCheckoutError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed">
                  {webCheckoutError}
                </div>
              )}

              <button
                type="button"
                onClick={handleLaunchCashfreeWebPay}
                disabled={isUpgrading}
                className="w-full py-3 rounded-2xl bg-[#00875A] hover:bg-[#00704A] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
              >
                {isUpgrading ? (
                  <span>Opening Cashfree...</span>
                ) : (
                  <>
                    <span>Pay with Cashfree &amp; Activate Pass</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
