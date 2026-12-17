import React from 'react';
import { X, Coffee, Sparkles } from 'lucide-react';

interface ZenFlowTeaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ZenFlowTeaModal: React.FC<ZenFlowTeaModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg flex flex-col bg-white rounded-3xl shadow-2xl border border-[#EBE5DA] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFE9DF] flex items-center justify-between bg-[#FCFAF7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2C241D]">Zen Flow Tea Ritual</h3>
              <p className="text-xs text-[#7A6E60]">Nervous system soothing botanicals</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A6E60] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-[#4A4036]">
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80">
            <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              The Calming Blend
            </h4>
            <p className="text-xs text-emerald-950/80 leading-relaxed">
              Green tea paired with holy basil (Tulsi), Ashwagandha, and whole Chamomile flower heads. Calibrates cortisol receptors and brings slow warmth to cold extremities during panic or acute worry.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-[#2C241D] text-xs uppercase tracking-wider mb-2">3-Minute Mindful Brew</h5>
            <ol className="text-xs text-[#6B5E50] space-y-2 list-decimal list-inside">
              <li>Warm 200ml of water just before boiling (around 80°C / 175°F).</li>
              <li>Steep whole leaves or blend bag for 3 slow minutes. Feel the warmth radiating into your hands through the mug ceramic.</li>
              <li>Take 3 deep physiological sighs (two sniffs in, long sigh out) while holding the warm cup to your chest.</li>
            </ol>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#EFE9DF] bg-[#FCFAF7] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 transition-colors cursor-pointer shadow-xs"
          >
            I'm Ready
          </button>
        </div>
      </div>
    </div>
  );
};
