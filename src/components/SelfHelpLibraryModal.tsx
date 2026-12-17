import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Lock,
  Wind,
  Eye,
  Brain,
  Archive,
  Moon,
  Compass,
  Smile,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { SELF_HELP_TASKS, type SelfHelpTask } from '../data/selfHelpTasks.ts';
import type { UserProfile } from '../types/index.ts';

interface SelfHelpLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onOpenUpgradeModal: () => void;
  onStartExercise?: (title: string) => void;
  onSendToChat?: (text: any) => Promise<void>;
  onBreathingComplete?: () => void;
}

const ICONS: Record<string, React.FC<{ className?: string }>> = {
  Wind,
  Eye,
  Brain,
  Archive,
  Moon,
  Compass,
  Smile,
  Shield,
};

export const SelfHelpLibraryModal: React.FC<SelfHelpLibraryModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onOpenUpgradeModal,
  onStartExercise,
  onSendToChat,
  onBreathingComplete,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const isPremium = Boolean(userProfile.subscription?.isPremium);

  if (!isOpen) return null;

  const categories = ['All', 'Anxiety & Panic', 'Sleep & Rest', 'Overthinking & CBT', 'Low Mood', 'Quick Calming'];

  const filteredTasks = selectedCategory === 'All'
    ? SELF_HELP_TASKS
    : SELF_HELP_TASKS.filter((t) => t.category === selectedCategory);

  const handleTaskClick = (task: SelfHelpTask) => {
    if (!task.isFree && !isPremium) {
      onOpenUpgradeModal();
      return;
    }
    if (onStartExercise) {
      onStartExercise(task.title);
    } else if (onSendToChat) {
      onSendToChat(task.title);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-[#EBE5DA] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFE9DF] flex items-center justify-between bg-[#FCFAF7] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2C241D]">Self-Help &amp; CBT Library</h3>
              <p className="text-xs text-[#7A6E60]">Calibrated clinical exercises for unhurried grounding</p>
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

        <div className="flex border-b border-[#EFE9DF] bg-[#FAF8F5] px-6 py-2 gap-2 overflow-x-auto no-scrollbar shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#2C241D] text-white shadow-xs'
                  : 'bg-white border border-[#EAE3D6] text-[#7A6E60] hover:text-[#2C241D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {filteredTasks.map((task) => {
            const Icon = ICONS[task.iconName] || Brain;
            const canAccess = task.isFree || isPremium;

            return (
              <div
                key={task.id}
                onClick={() => handleTaskClick(task)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  canAccess
                    ? 'bg-white border-[#EAE3D6] hover:border-[#8C7355] hover:shadow-xs'
                    : 'bg-[#FAF8F5] border-[#EFE9DF] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${task.color}15`, color: task.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-[#2C241D]">{task.title}</h4>
                      {task.isFree ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          FREE
                        </span>
                      ) : !isPremium ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" /> PLUS
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-[#7A6E60] mt-0.5 line-clamp-2">{task.description}</p>
                    <span className="inline-block mt-1.5 text-[11px] font-medium text-[#A39686]">
                      {task.duration} • {task.category}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {canAccess ? (
                    <button
                      type="button"
                      className="px-3.5 py-1.5 rounded-xl bg-[#2C241D] text-white text-xs font-semibold hover:bg-[#3D3328] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      Start
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenUpgradeModal();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Unlock
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
