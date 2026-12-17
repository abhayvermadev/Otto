import React, { useState, useEffect } from 'react';
import { Wind, Eye, RotateCcw, Check, Heart } from 'lucide-react';

export type TechniqueType = 'physiological_sigh' | 'box_breathing' | '4_7_8' | '54321_grounding';

interface GroundingBubbleProps {
  technique: TechniqueType;
  cue?: string;
  onComplete?: () => void;
}

export const GroundingBubble: React.FC<GroundingBubbleProps> = ({ technique, cue, onComplete }) => {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'inhale1' | 'inhale2' | 'exhale' | 'hold' | 'step' | 'done'>('idle');
  const [counter, setCounter] = useState(0);
  const [groundingStep, setGroundingStep] = useState(0);

  useEffect(() => {
    if (phase === 'done') {
      onComplete?.();
    }
  }, [phase, onComplete]);

  // 1. Physiological Sigh: Inhale nose (3s) -> extra sip (1s) -> slow exhale mouth (6s)
  useEffect(() => {
    if (!isActive) return;

    if (technique === 'physiological_sigh') {
      let currentCycle = 0;
      let timer: any;

      const runSigh = () => {
        if (currentCycle >= 3) {
          setPhase('done');
          setIsActive(false);
          return;
        }

        // Step 1: Deep inhale (3s)
        setPhase('inhale1');
        setCounter(3);
        let count = 3;
        const c1 = setInterval(() => {
          count -= 1;
          setCounter(count);
          if (count <= 0) {
            clearInterval(c1);
            // Step 2: Second sip of air on top (1.5s)
            setPhase('inhale2');
            setCounter(1);
            setTimeout(() => {
              // Step 3: Long, slow exhale (6s)
              setPhase('exhale');
              setCounter(6);
              let exCount = 6;
              const c2 = setInterval(() => {
                exCount -= 1;
                setCounter(exCount);
                if (exCount <= 0) {
                  clearInterval(c2);
                  currentCycle += 1;
                  runSigh();
                }
              }, 1000);
            }, 1500);
          }
        }, 1000);
      };

      runSigh();
      return () => clearTimeout(timer);
    }

    if (technique === 'box_breathing') {
      let cycle = 0;
      let interval: any;

      const runBox = () => {
        if (cycle >= 2) {
          setPhase('done');
          setIsActive(false);
          return;
        }

        // Inhale 4s -> Hold 4s -> Exhale 4s -> Hold 4s
        setPhase('inhale1');
        setCounter(4);
        let c = 4;
        interval = setInterval(() => {
          c -= 1;
          setCounter(c);
          if (c <= 0) {
            clearInterval(interval);
            setPhase('hold');
            setCounter(4);
            let h = 4;
            interval = setInterval(() => {
              h -= 1;
              setCounter(h);
              if (h <= 0) {
                clearInterval(interval);
                setPhase('exhale');
                setCounter(4);
                let e = 4;
                interval = setInterval(() => {
                  e -= 1;
                  setCounter(e);
                  if (e <= 0) {
                    clearInterval(interval);
                    cycle += 1;
                    runBox();
                  }
                }, 1000);
              }
            }, 1000);
          }
        }, 1000);
      };

      runBox();
      return () => clearInterval(interval);
    }
  }, [isActive, technique]);

  const groundingPrompts = [
    { title: 'Look around you', detail: 'Spot 3 things you can see right now.' },
    { title: 'Feel your body', detail: 'Feel 2 physical textures (your sleeve, the floor under your feet).' },
    { title: 'Tune in quietly', detail: 'Notice 1 subtle sound in the room.' },
  ];

  return (
    <div className="mt-3 pt-2.5 border-t border-[#EFE8DC]">
      {!isActive && phase !== 'done' ? (
        <div className="flex items-center justify-between gap-3 bg-[#FAF6EE] p-2.5 rounded-xl border border-[#E9DEC9]/80 text-xs">
          <div className="flex items-center gap-2 text-[#63513C]">
            <Wind className="w-4 h-4 text-[#A87232] shrink-0" />
            <span className="font-medium">
              {technique === '54321_grounding'
                ? 'Try a quick 3-step sensory check with Otto'
                : 'Follow along for 3 quick breaths (30s)'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsActive(true);
              setPhase(technique === '54321_grounding' ? 'step' : 'inhale1');
              setGroundingStep(0);
            }}
            className="px-2.5 py-1 rounded-lg bg-[#3D342A] text-white hover:bg-[#2B241C] text-[11px] font-medium transition-all cursor-pointer shadow-2xs whitespace-nowrap"
          >
            {technique === '54321_grounding' ? 'Start check' : 'Breathe with me'}
          </button>
        </div>
      ) : null}

      {/* Interactive Breathing Loop */}
      {isActive && technique !== '54321_grounding' && (
        <div className="bg-[#F6EFE3] p-4 rounded-xl border border-[#E4D5BE] flex flex-col items-center justify-center text-center overflow-hidden transition-all duration-300">
          {/* Visual Pulse Circle */}
          <div className="relative w-24 h-24 flex items-center justify-center my-1">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ease-in-out shadow-inner ${
                phase === 'inhale1'
                  ? 'scale-125 duration-[3000ms] bg-[#C5A880]'
                  : phase === 'inhale2'
                  ? 'scale-135 duration-[1500ms] bg-[#D2B48C]'
                  : phase === 'exhale'
                  ? 'scale-95 duration-[6000ms] bg-[#E1D4BF]'
                  : phase === 'hold'
                  ? 'scale-125 duration-[4000ms] bg-[#C5A880]'
                  : 'scale-100 duration-500 bg-[#C5A880]'
              }`}
            >
              <span className="text-lg font-mono font-semibold text-[#3D342A]">
                {counter > 0 ? counter : ''}
              </span>
            </div>
          </div>

          {/* Instruction Cue */}
          <div className="mt-1">
            <p className="text-xs font-semibold text-[#3D342A]">
              {phase === 'inhale1' && 'Breathe in through your nose...'}
              {phase === 'inhale2' && 'Now take a second little sip of air on top...'}
              {phase === 'exhale' && 'Slowly let it all out through your mouth...'}
              {phase === 'hold' && 'Gently hold...'}
            </p>
            <p className="text-[10px] text-[#786650] mt-0.5">
              {cue || "Dropping your shoulders, nothing else to do right now."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsActive(false);
              setPhase('idle');
            }}
            className="mt-3 text-[10px] text-[#8C7A65] underline hover:text-[#3D342A] cursor-pointer"
          >
            Done / Stop
          </button>
        </div>
      )}

      {/* Interactive 5-4-3-2-1 Sensory Step */}
      {isActive && technique === '54321_grounding' && (
        <div className="bg-[#F6EFE3] p-3.5 rounded-xl border border-[#E4D5BE] text-xs text-[#4F4131] transition-all duration-300">
          <div className="flex items-center gap-2 font-medium text-[#2E251B] mb-1">
            <Eye className="w-3.5 h-3.5 text-[#A87232]" />
            <span>Step {groundingStep + 1} of 3: {groundingPrompts[groundingStep].title}</span>
          </div>
          <p className="text-xs text-[#5C4D3D] leading-relaxed mb-3">
            {groundingPrompts[groundingStep].detail}
          </p>

          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#8C7A65]">Take your time</span>
            {groundingStep < groundingPrompts.length - 1 ? (
              <button
                type="button"
                onClick={() => setGroundingStep((prev) => prev + 1)}
                className="px-2.5 py-1 rounded-lg bg-[#3D342A] text-white hover:bg-[#2B241C] text-[11px] font-medium transition-colors cursor-pointer"
              >
                Got it → Next
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsActive(false);
                  setPhase('done');
                }}
                className="px-2.5 py-1 rounded-lg bg-[#557A46] text-white hover:bg-[#466639] text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Finished</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Completed State */}
      {phase === 'done' && (
        <div className="flex items-center justify-between bg-[#F0F6EC] border border-[#D2E2C8] p-2 rounded-xl text-xs text-[#3E5C31]">
          <div className="flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-[#557A46]" />
            <span>Nice job taking that moment. Whenever you're ready, we're right here.</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setPhase('idle');
              setIsActive(true);
              setGroundingStep(0);
            }}
            className="text-[10px] text-[#4F6D40] underline hover:text-[#2E4225] cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Again</span>
          </button>
        </div>
      )}
    </div>
  );
};
