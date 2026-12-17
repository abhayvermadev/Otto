import React from 'react';
import { Coffee, ArrowRight, X } from 'lucide-react';

interface ZenFlowTeaCardProps {
  onOpenModal: () => void;
  onSendContinuation: (text: string) => void;
  onDismiss: () => void;
}

export const ZenFlowTeaCard: React.FC<ZenFlowTeaCardProps> = ({
  onOpenModal,
  onSendContinuation,
  onDismiss,
}) => {
  return (
    <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-200/80 dark:border-emerald-700/40 shadow-xs relative">
      <button
        type="button"
        onClick={onDismiss}
        className="absolute top-3 right-3 text-emerald-700/60 dark:text-emerald-300/60 hover:text-emerald-900 hover:dark:text-emerald-100 p-1 cursor-pointer"
        aria-label="Dismiss tea ritual recommendation"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="flex items-start gap-3 pr-6">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
          <Coffee className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
              Post-Breathing Ritual
            </span>
          </div>
          <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-100">
            Zen Flow Stress Relief Green Tea
          </h4>
          <p className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80 mt-1 leading-relaxed">
            Pair your somatic exhale with a mindful warm cup of organic chamomile, ashwagandha, and tulsi tea.
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenModal}
          className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
        >
          View Ritual Recipe
          <ArrowRight className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={() => onSendContinuation("I made the tea, let's talk.")}
          className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/10 hover:bg-white text-emerald-900 dark:text-emerald-100 text-xs font-medium border border-emerald-200 dark:border-white/15 transition-colors cursor-pointer"
        >
          I made the tea
        </button>
      </div>
    </div>
  );
};
