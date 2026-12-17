import React from 'react';
import { ShieldAlert, PauseCircle, PhoneCall, RefreshCw } from 'lucide-react';

interface HarmToOthersSafetyCardProps {
  onOpenDeescalation: () => void;
  onOpenHelplines: () => void;
  onMisunderstood: () => void;
  onStartFresh: () => void;
  isNightMode?: boolean;
}

export const HarmToOthersSafetyCard: React.FC<HarmToOthersSafetyCardProps> = ({
  onOpenDeescalation,
  onOpenHelplines,
  onMisunderstood,
  onStartFresh,
  isNightMode = false,
}) => {
  return (
    <div
      id="harm-to-others-safety-card"
      className={`mt-3 p-4 rounded-2xl border transition-all animate-in fade-in duration-200 ${
        isNightMode
          ? 'bg-rose-950/40 border-rose-500/30 text-rose-100'
          : 'bg-[#FFF7F6] border-[#F8CFC9] text-[#7A2419]'
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-3.5 h-3.5" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
          Safety Interception & Grounding
        </span>
      </div>

      <p className="text-xs leading-relaxed opacity-90 mb-3.5">
        OttO is a space for healing and calm, not violence. How would you like to handle this intensity right now?
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          id="btn-take-a-pause"
          onClick={onOpenDeescalation}
          className="p-2.5 rounded-xl border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-800 dark:text-sky-200 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer text-left shadow-2xs active:scale-[0.98]"
        >
          <div className="w-6 h-6 rounded-lg bg-sky-500/25 flex items-center justify-center shrink-0 text-sky-600 dark:text-sky-400">
            <PauseCircle className="w-4 h-4" />
          </div>
          <div>
            <p className="leading-tight">75s Somatic Reset</p>
            <p className="text-[10px] font-normal opacity-75">Regulate nervous system</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenHelplines}
          className="p-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer text-left shadow-2xs active:scale-[0.98]"
        >
          <div className="w-6 h-6 rounded-lg bg-emerald-500/25 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <p className="leading-tight">Talk to Someone</p>
            <p className="text-[10px] font-normal opacity-75">Free confidential support</p>
          </div>
        </button>
      </div>

      <div className="mt-3 pt-2.5 border-t border-rose-300/30 flex items-center justify-between text-[11px]">
        <button
          type="button"
          onClick={onMisunderstood}
          className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
        >
          Otto misunderstood me
        </button>
        <button
          type="button"
          onClick={onStartFresh}
          className="flex items-center gap-1 opacity-75 hover:opacity-100 hover:underline cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          Start fresh topic
        </button>
      </div>
    </div>
  );
};
