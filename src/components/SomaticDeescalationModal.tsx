import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Wind,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Droplets,
  Play,
  Pause,
} from 'lucide-react';

interface SomaticDeescalationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

type BreathPhase = 'Inhale' | 'Hold' | 'Exhale';

export const SomaticDeescalationModal: React.FC<SomaticDeescalationModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const totalCycles = 4; // 4 cycles of 4s Inhale + 4s Hold + 6s Exhale = ~56s total

  const [phase, setPhase] = useState<BreathPhase>('Inhale');
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState<number>(4);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // Phase timings: Inhale 4s, Hold 4s, Exhale 6s
  const PHASE_DURATIONS: Record<BreathPhase, number> = {
    Inhale: 4,
    Hold: 4,
    Exhale: 6,
  };

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // When modal opens, start the breathing circle immediately
  useEffect(() => {
    if (!isOpen) {
      setIsPaused(false);
      setCurrentCycle(1);
      setPhase('Inhale');
      setPhaseSecondsLeft(4);
      setIsFinished(false);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    // Auto-start immediately on open
    setIsPaused(false);
    setCurrentCycle(1);
    setPhase('Inhale');
    setPhaseSecondsLeft(4);
    setIsFinished(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || isFinished || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setPhaseSecondsLeft((prev) => {
        if (prev > 1) {
          return prev - 1;
        }

        // Transition to next phase
        if (phase === 'Inhale') {
          setPhase('Hold');
          return PHASE_DURATIONS.Hold;
        } else if (phase === 'Hold') {
          setPhase('Exhale');
          return PHASE_DURATIONS.Exhale;
        } else {
          // End of Exhale -> Check if completed all cycles
          if (currentCycle >= totalCycles) {
            setIsFinished(true);
            return 0;
          } else {
            setCurrentCycle((c) => c + 1);
            setPhase('Inhale');
            return PHASE_DURATIONS.Inhale;
          }
        }
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, isPaused, isFinished, phase, currentCycle]);

  if (!isOpen) return null;

  const handleRestart = () => {
    setIsPaused(false);
    setCurrentCycle(1);
    setPhase('Inhale');
    setPhaseSecondsLeft(PHASE_DURATIONS.Inhale);
    setIsFinished(false);
  };

  return (
    <div
      id="somatic-deescalation-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="somatic-deescalation-card"
        className="relative w-full max-w-md bg-[#FAF8F5] dark:bg-[#1A2234] text-[#2C241D] dark:text-[#F0F5FA] rounded-3xl shadow-2xl border border-[#E8DFD3] dark:border-white/10 overflow-hidden flex flex-col font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-b from-[#F7EFE4] to-[#FAF8F5] dark:from-white/10 dark:to-transparent border-b border-[#E8DFD3] dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-300 flex items-center justify-center">
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#231E19] dark:text-white">Take a Pause</h3>
              <p className="text-[11px] text-[#7A6C5B] dark:text-white/60">50-Second Heart Rate Steadying</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5C4F40] dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body: Direct interactive breathing circle */}
        <div className="p-6 flex flex-col items-center justify-center text-center">
          {!isFinished ? (
            <div className="w-full flex flex-col items-center space-y-5 py-1">
              {/* Progress counter & state indicator */}
              <div className="w-full flex items-center justify-between px-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 animate-pulse" />
                  Cycle {currentCycle} of {totalCycles}
                </span>
                <span className="font-semibold text-xs text-[#7A6C5B] dark:text-white/70">
                  {phase === 'Inhale'
                    ? 'Inhale deep through nose'
                    : phase === 'Hold'
                    ? 'Gently pause & soften'
                    : 'Long sigh out through mouth'}
                </span>
              </div>

              {/* Dynamic Animated Breathing Sphere */}
              <div className="relative flex items-center justify-center w-56 h-56 my-2">
                {/* Outer animated halo: smooth 4s expand / 4s hold / 6s contract */}
                <div
                  className={`absolute rounded-full transition-all ease-in-out ${
                    phase === 'Inhale'
                      ? 'w-52 h-52 bg-sky-400/30 ring-16 ring-sky-400/15 duration-[4000ms] scale-100'
                      : phase === 'Hold'
                      ? 'w-52 h-52 bg-teal-400/35 ring-16 ring-teal-400/20 duration-[1000ms] scale-100'
                      : 'w-24 h-24 bg-sky-300/25 ring-6 ring-sky-300/10 duration-[6000ms] scale-95'
                  }`}
                />

                {/* Second inner glowing layer */}
                <div
                  className={`absolute rounded-full transition-all ease-in-out ${
                    phase === 'Inhale'
                      ? 'w-40 h-40 bg-sky-300/35 duration-[4000ms]'
                      : phase === 'Hold'
                      ? 'w-40 h-40 bg-teal-300/40 duration-[1000ms]'
                      : 'w-20 h-20 bg-sky-200/20 duration-[6000ms]'
                  }`}
                />

                {/* Inner central text node */}
                <div className="relative z-10 flex flex-col items-center justify-center select-none">
                  <span
                    className={`text-sm font-bold tracking-widest uppercase transition-colors duration-500 ${
                      phase === 'Inhale'
                        ? 'text-sky-700 dark:text-sky-300'
                        : phase === 'Hold'
                        ? 'text-teal-700 dark:text-teal-300'
                        : 'text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    {phase}
                  </span>
                  <span className="text-4xl font-extrabold text-[#1F2937] dark:text-white font-mono mt-0.5">
                    {phaseSecondsLeft}s
                  </span>
                  <span className="text-[11px] font-medium text-[#6B7280] dark:text-white/60 mt-1">
                    {phase === 'Inhale'
                      ? 'Filling lungs'
                      : phase === 'Hold'
                      ? 'Stillness'
                      : 'Releasing adrenaline'}
                  </span>
                </div>
              </div>

              {/* Helper tip */}
              <p className="text-[11px] text-[#7A6C5B] dark:text-white/60 max-w-xs leading-relaxed">
                Prolonged exhalation stimulates your vagus nerve to slow your racing pulse and regain calm.
              </p>

              {/* Controls */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPaused(!isPaused)}
                  className="px-4 py-2 rounded-xl bg-[#2C241D] dark:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-transform"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-3.5 py-2 rounded-xl border border-[#D5C9B8] dark:border-white/20 text-[#52473C] dark:text-white/80 text-xs font-semibold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center py-2 animate-in fade-in duration-300">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-[#231E19] dark:text-white">
                  Your heart rate is steadying.
                </h4>
                <p className="text-xs text-[#736555] dark:text-white/70 leading-relaxed max-w-xs mx-auto">
                  You paused and gave your body time to metabolize that surge of adrenaline. You're back in control. We can now talk through what happened without you doing anything you would regret.
                </p>
              </div>

              {/* Water reminder */}
              <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-xs text-teal-800 dark:text-teal-200 flex items-center gap-2 text-left">
                <Droplets className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="text-[11px]">Tip: Taking a sip of cold water right now further activates your body's relaxation reflex.</span>
              </div>

              <div className="flex gap-2 pt-2 w-full">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-[#D8CEBE] dark:border-white/20 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repeat</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onComplete();
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>Return to OttO</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
