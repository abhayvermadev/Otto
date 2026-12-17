import React, { useState } from 'react';
import {
  X,
  Shield,
  Lock,
  EyeOff,
  Database,
  Trash2,
  CheckCircle2,
} from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearMemory?: () => Promise<void>;
}

type TabType = 'principles' | 'storage' | 'security' | 'rights';

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('principles');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-[#EBE5DA] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFE9DF] flex items-center justify-between bg-[#FCFAF7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F3EDE2] text-[#6E5A44] flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#8C7355]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#2C241D]">Privacy Policy</h3>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EBE5DA] text-[#6E5A44]">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-[#7A6E60]">How OttO guards your reflections and emotional journey</p>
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

        {/* Tab Navigation */}
        <div className="flex border-b border-[#EFE9DF] bg-[#FAF8F5] px-6 gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'principles', label: 'Core Principles', icon: Lock },
              { id: 'storage', label: 'Data & Storage', icon: Database },
              { id: 'security', label: 'Security', icon: EyeOff },
              { id: 'rights', label: 'Your Rights & Deletion', icon: Trash2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#2C241D] text-[#2C241D]'
                    : 'border-transparent text-[#7A6E60] hover:text-[#2C241D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm text-[#4A4036] leading-relaxed">
          {activeTab === 'principles' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F8F5EF] border border-[#EBE3D5]">
                <h4 className="text-sm font-bold text-[#2C241D] flex items-center gap-2 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  You Own Your Story
                </h4>
                <p className="text-xs text-[#6B5E50]">
                  OttO exists to hold space for you when you need it, and root for you to need it less. We never sell your thoughts, feelings, or conversation data to advertisers, brokers, or third parties.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-[#2C241D] text-xs uppercase tracking-wider mb-2">Zero Ad Tracking</h5>
                <p className="text-xs text-[#6B5E50]">
                  OttO has zero cross-site advertising pixels, tracking cookies, or commercial telemetry frameworks. Your mental health sanctuary remains entirely private.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-[#2C241D] text-xs uppercase tracking-wider mb-2">AI Processing Ethics</h5>
                <p className="text-xs text-[#6B5E50]">
                  Your conversations are passed through secure API routes to provide real-time supportive reflections and are not used to train public foundational AI models without consent.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'storage' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-[#2C241D] text-sm mb-1">Where Your Data Lives</h4>
                <p className="text-xs text-[#6B5E50]">
                  Account credentials, profile preferences, and session continuity are stored securely using Google Cloud Firestore and encrypted local device storage for rapid offline recovery.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#2C241D] text-sm mb-1">Local-First Cache</h4>
                <p className="text-xs text-[#6B5E50]">
                  On mobile and PWA installations, session summaries and grounding exercise notes are cached locally so your coping tools are ready even when you have no network connection.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-[#2C241D] text-sm mb-1">Encryption in Transit & At Rest</h4>
                <p className="text-xs text-[#6B5E50]">
                  All communication between your device and OttO servers is enforced via TLS 1.3 / HTTPS encryption. Storage backends utilize industry-standard AES-256 encryption at rest.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#2C241D] text-sm mb-1">Biometrics & Device Locks</h4>
                <p className="text-xs text-[#6B5E50]">
                  When running as a native Android app, OttO integrates with device-level secure sandbox storage to prevent other installed apps from accessing your reflection history.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'rights' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-[#2C241D] text-sm mb-1">Instant Account & Data Purge</h4>
                <p className="text-xs text-[#6B5E50]">
                  You have the unconditional right to delete your profile, chat history, and emotional logs at any time. When you trigger an account reset or deletion from your profile menu, all associated Firestore documents are purged immediately.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#2C241D] text-sm mb-1">Data Export</h4>
                <p className="text-xs text-[#6B5E50]">
                  You can download your reflection summaries and insights as a clean text or PDF document directly from your device at any time.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EFE9DF] bg-[#FCFAF7] flex items-center justify-between">
          <p className="text-[11px] text-[#7A6E60]">Questions? Contact <a href="mailto:support@meetotto.in" className="underline font-medium hover:text-[#2C241D]">support@meetotto.in</a></p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#2C241D] text-white text-xs font-semibold hover:bg-[#3D3328] transition-colors cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
