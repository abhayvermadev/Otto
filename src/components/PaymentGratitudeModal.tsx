import React from 'react';
import { X, Heart } from 'lucide-react';

export interface PaymentGratitudeData {
  orderId?: string;
  amount?: number;
  userName?: string;
  note?: string;
  timestamp?: number | string;
}

interface PaymentGratitudeModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: PaymentGratitudeData | null;
}

export const PaymentGratitudeModal: React.FC<PaymentGratitudeModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md flex flex-col bg-white dark:bg-[#1A161F] rounded-3xl shadow-2xl border border-[#EBE5DA] dark:border-white/10 overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center text-[#6B5A4B] dark:text-white/70 bg-black/5 dark:bg-white/10 hover:bg-black/10 hover:dark:bg-white/20 active:scale-95 transition-all cursor-pointer"
          aria-label="Close message and return to chat"
          title="Return to conversation"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative pt-7 pb-5 px-6 text-center bg-gradient-to-b from-[#FFF2EB] via-[#FCFAF7] dark:from-rose-500/15 dark:via-transparent border-b border-[#EDE3D6] dark:border-white/10">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-500 shadow-sm mb-3">
            <Heart className="w-8 h-8 fill-rose-500 animate-pulse" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold tracking-wide uppercase mb-2">
            Contribution Confirmed
          </span>
          <h3 className="text-xl font-bold text-[#2C241D] dark:text-white">
            Thank you, {data?.userName || 'Friend'}
          </h3>
          <p className="text-xs text-[#7A6E60] dark:text-white/70 mt-1">
            {data?.amount ? `₹${data.amount} received` : 'Payment received'} • You keep OttO free of ads & tracking
          </p>
        </div>

        <div className="p-6 space-y-4 text-xs text-[#4A4036] dark:text-white/80 leading-relaxed text-center">
          <p>
            Your contribution directly funds the high-performance AI inference servers and SMS OTP gateways that allow anyone going through a hard hour to find peace immediately.
          </p>
          {data?.orderId && (
            <p className="font-mono text-[10px] text-gray-400">
              Transaction ID: {data.orderId}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#2C241D] dark:bg-white dark:text-[#1A161F] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
          >
            Return to Conversation
          </button>
        </div>
      </div>
    </div>
  );
};
