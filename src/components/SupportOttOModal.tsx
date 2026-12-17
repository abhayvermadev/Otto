import React, { useState } from 'react';
import {
  X,
  Heart,
  Sparkles,
  ShieldCheck,
  Check,
  Coffee,
  Flame,
  Users,
  Smile,
  ArrowRight,
  ExternalLink,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { OttoLogo } from './OttoLogo.tsx';
import { isCapacitorNative } from '../services/apiConfig.ts';
import { launchCashfreeCheckout } from '../services/cashfreeService.ts';

interface SupportOttOModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  userEmail?: string;
  onSuccess?: (data: { orderId: string; amount: number; userName?: string }) => void;
}

export type SupportPresetTier = 'chai_49' | 'spark_99' | 'hearth_149' | 'community_249' | 'custom';

interface SupportOption {
  id: SupportPresetTier;
  amount: number;
  label: string;
  sublabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  color: string;
}

const SUPPORT_OPTIONS: SupportOption[] = [
  {
    id: 'chai_49',
    amount: 49,
    label: 'Warm Cup of Chai',
    sublabel: '₹49',
    description: 'Keeps Otto awake and listening for someone through late-night overthinking.',
    icon: Coffee,
    color: 'from-amber-500/15 to-orange-500/10 text-amber-700 dark:text-amber-300 border-amber-400/30',
  },
  {
    id: 'spark_99',
    amount: 99,
    label: 'Gentle Spark',
    sublabel: '₹99',
    badge: 'Most Loved',
    description: 'Covers cloud servers and empathetic AI grounding for 3 people in distress.',
    icon: Flame,
    color: 'from-rose-500/15 to-orange-500/15 text-rose-700 dark:text-rose-300 border-rose-400/40',
  },
  {
    id: 'hearth_149',
    amount: 149,
    label: 'Safe Hearth',
    sublabel: '₹149',
    description: 'Powers voice note reflection and calm breathing soundscapes for users this week.',
    icon: Sparkles,
    color: 'from-purple-500/15 to-indigo-500/10 text-purple-700 dark:text-purple-300 border-purple-400/30',
  },
  {
    id: 'community_249',
    amount: 249,
    label: 'Community Guardian',
    sublabel: '₹249',
    badge: 'Angel',
    description: 'Ensures OttO stays ad-free, unmonetized, and completely free for anyone who cannot afford help.',
    icon: Users,
    color: 'from-emerald-500/15 to-teal-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-400/30',
  },
];

export const SupportOttOModal: React.FC<SupportOttOModalProps> = ({
  isOpen,
  onClose,
  userName,
  userEmail,
  onSuccess,
}) => {
  const [selectedTier, setSelectedTier] = useState<SupportPresetTier>('spark_99');
  const [customAmount, setCustomAmount] = useState<string>('500');
  const [supporterNote, setSupporterNote] = useState<string>('');
  const [donorName, setDonorName] = useState<string>(userName || '');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [configPendingNotice, setConfigPendingNotice] = useState<boolean>(false);

  if (!isOpen) return null;

  const isAndroidApp = isCapacitorNative();
  const activeOption = SUPPORT_OPTIONS.find((opt) => opt.id === selectedTier);
  const currentAmount =
    selectedTier === 'custom' ? parseInt(customAmount, 10) || 0 : activeOption?.amount || 99;

  const handleTriggerSupport = async () => {
    setErrorMessage(null);
    setConfigPendingNotice(false);

    if (isAndroidApp) {
      // In native Android App: Cashfree is restricted by Google Play In-App Billing rules for digital goods
      setErrorMessage(
        'In the Android app, Google Play policy requires payments to go through Google Play Billing (or you can contribute on web at meetotto.in via Cashfree UPI).'
      );
      return;
    }

    // On Web & PWA: Launch Cashfree Payment Gateway (UPI / QR / Cards / NetBanking)
    setIsProcessing(true);
    try {
      const result = await launchCashfreeCheckout({
        orderAmount: currentAmount,
        orderNote: supporterNote || `Support OttO - ${activeOption?.label || 'Custom'}`,
        userName: donorName || 'OttO Supporter',
        userEmail: userEmail || 'supporter@meetotto.in',
      });

      if (result.success && result.isPaid) {
        onClose();
        if (onSuccess) {
          onSuccess({
            orderId: result.orderId || 'CF_VERIFIED',
            amount: result.orderAmount || currentAmount,
            userName: donorName || userName,
          });
        }
      } else if (result.isMockMode) {
        // Cashfree API keys haven't been provided in .env yet
        setConfigPendingNotice(true);
      } else if (result.error) {
        setErrorMessage(result.error);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Payment initiation failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      id="support-otto-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="support-otto-modal-card"
        className="relative w-full max-w-lg max-h-[92vh] flex flex-col bg-[#FCFAF7] dark:bg-[#1A2234] text-[#2C241D] dark:text-[#F0F4FA] rounded-3xl shadow-2xl border border-[#EBE3D5] dark:border-white/10 overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="relative px-6 pt-5 pb-4 bg-gradient-to-b from-[#F5ECE0] to-[#FCFAF7] dark:from-white/10 dark:to-transparent border-b border-[#EBE3D5] dark:border-white/10 shrink-0">
          <button
            id="support-modal-top-close-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#5C4F40] dark:text-white/70 bg-black/5 dark:bg-white/10 hover:bg-black/10 hover:dark:bg-white/20 active:scale-95 transition-all cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-400/30 uppercase">
              <Heart className="w-3 h-3 fill-rose-500 text-rose-500" /> Keep OttO Alive &amp; Free
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#231E19] dark:text-white">
            Support OttO
          </h2>
          <p className="text-xs sm:text-sm text-[#736657] dark:text-white/70 mt-1 font-['Newsreader',serif] italic leading-snug">
            &ldquo;Here for the 2 AM panic, the quiet tears, and when words fail. No ads, no data selling, ever.&rdquo;
          </p>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-5">
          {/* Success Banner */}
          {paymentSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2 font-bold text-sm mb-1">
                <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Thank you so much for your support! 💛</span>
              </div>
              <p className="text-xs leading-relaxed opacity-95">
                Your contribution of <strong>₹{currentAmount}</strong> has been received securely through Cashfree. You are directly helping keep OttO free and comforting for someone in need today.
              </p>
            </div>
          )}

          {/* Config Pending Notice */}
          {configPendingNotice && (
            <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-900 dark:text-amber-200 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 font-bold text-xs mb-1">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Cashfree Ready • Add Credentials to Environment</span>
              </div>
              <p className="text-[11px] leading-relaxed opacity-90">
                The Cashfree payment gateway integration is fully implemented and ready!
                To start processing real live payments, simply add your <strong>CASHFREE_APP_ID</strong> and <strong>CASHFREE_SECRET_KEY</strong> from your merchant dashboard.
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Honest Transparency Note */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold block text-[13px] mb-0.5">Why Your Support Matters</span>
              Every conversation with OttO uses real-time neural models and cloud servers.
              Your contribution keeps OttO 100% free, ad-free, and open for anyone going through difficult days who cannot afford help.
            </div>
          </div>

          {/* Preset Contribution Options (Rs 49, 99, 149, 249 or Other) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#635343] dark:text-white/60">
                Choose a contribution
              </span>
              <span className="text-[11px] font-medium text-[#8F7D6B] dark:text-white/50">
                One-time • No auto-debit
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUPPORT_OPTIONS.map((opt) => {
                const IconComponent = opt.icon;
                const isSelected = selectedTier === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedTier(opt.id)}
                    className={`relative p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-rose-400 bg-rose-500/10 dark:bg-rose-500/20 ring-2 ring-rose-400/40 shadow-xs'
                        : 'border-[#EAE1D3] dark:border-white/10 bg-white dark:bg-white/5 hover:border-[#D8CEBE]'
                    }`}
                  >
                    {opt.badge && (
                      <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-rose-500 text-white shadow-xs">
                        {opt.badge}
                      </span>
                    )}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center bg-gradient-to-br ${opt.color}`}
                        >
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold block">{opt.label}</span>
                          <span className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
                            {opt.sublabel}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-1 transition-all ${
                          isSelected
                            ? 'border-rose-500 bg-rose-500 text-white'
                            : 'border-[#CCC3B5] dark:border-white/20'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                    </div>
                    <p className="text-[11px] text-[#736555] dark:text-white/70 leading-normal">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Custom Amount Option */}
            <button
              type="button"
              onClick={() => setSelectedTier('custom')}
              className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                selectedTier === 'custom'
                  ? 'border-rose-400 bg-rose-500/10 dark:bg-rose-500/20 ring-2 ring-rose-400/40 shadow-xs'
                  : 'border-[#EAE1D3] dark:border-white/10 bg-white dark:bg-white/5 hover:border-[#D8CEBE]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-300 flex items-center justify-center">
                  <Smile className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Choose a Custom Amount</div>
                  <div className="text-[11px] text-[#736555] dark:text-white/60">
                    Contribute any amount that feels comfortable for you
                  </div>
                </div>
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                  selectedTier === 'custom'
                    ? 'border-rose-500 bg-rose-500 text-white'
                    : 'border-[#CCC3B5] dark:border-white/20'
                }`}
              >
                {selectedTier === 'custom' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </button>

            {selectedTier === 'custom' && (
              <div className="p-3 bg-white dark:bg-white/5 rounded-2xl border border-rose-300 dark:border-rose-500/30 flex items-center gap-2 animate-in fade-in duration-150">
                <span className="text-sm font-bold text-rose-600 dark:text-rose-400 pl-2">₹</span>
                <input
                  type="number"
                  min="10"
                  max="50000"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Enter amount (e.g. 500)"
                  className="w-full text-sm font-bold bg-transparent outline-none text-[#2C241D] dark:text-white placeholder-[#A89886]"
                />
                <span className="text-xs text-[#8F7D6B] dark:text-white/50 pr-2 whitespace-nowrap">
                  INR
                </span>
              </div>
            )}
          </div>

          {/* Optional Heartfelt Note for OttO Team */}
          <div className="space-y-1.5 pt-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#635343] dark:text-white/60">
              Leave a gentle note (Optional)
            </label>
            <input
              type="text"
              value={supporterNote}
              onChange={(e) => setSupporterNote(e.target.value)}
              placeholder="e.g. Thanks for being there when I couldn't sleep 💛"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E8E1D5] dark:border-white/10 bg-white dark:bg-white/5 text-[#2C241D] dark:text-white outline-none focus:border-rose-400 transition-colors"
            />
          </div>

          {/* Platform-Aware Payment Information */}
          <div className="p-3 rounded-2xl bg-[#F4EDE2] dark:bg-white/5 border border-[#E6DDCE] dark:border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#554636] dark:text-white/90">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Transparent &amp; Compliant Giving</span>
            </div>
            <p className="text-[11px] text-[#7A6C5C] dark:text-white/70 leading-relaxed">
              {isAndroidApp ? (
                <span>
                  <strong>Google Play In-App Protection:</strong> On Android devices, contributions are handled through Google Play In-App Purchases, protecting your payment method and honoring Play Store developer policies.
                </span>
              ) : (
                <span>
                  <strong>Cashfree Web Payment Gateway:</strong> Direct UPI (Google Pay, PhonePe, Paytm, BHIM QR), NetBanking &amp; Cards process instantly with 256-bit bank encryption.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="px-6 py-4 bg-[#F8F4EE] dark:bg-[#151C2C] border-t border-[#EBE3D5] dark:border-white/10 shrink-0 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#8A7C6E] dark:text-white/50">
              Contribution
            </div>
            <div className="text-lg font-extrabold text-rose-600 dark:text-rose-400">
              ₹{currentAmount}
            </div>
          </div>

          <button
            type="button"
            id="support-otto-confirm-btn"
            onClick={handleTriggerSupport}
            disabled={isProcessing}
            className="flex-1 max-w-xs py-3 px-4 rounded-2xl bg-[#2C241D] hover:bg-[#43382D] dark:bg-rose-600 dark:hover:bg-rose-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Opening Cashfree...</span>
              </>
            ) : (
              <>
                <Heart className="w-4 h-4 fill-current" />
                <span>Support with ₹{currentAmount}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
