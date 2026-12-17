import React from 'react';
import { X } from 'lucide-react';
import { AdminDashboardScreen } from './AdminDashboardScreen.tsx';
import type { AppThemeMode } from './MenuDrawer.tsx';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminEmail: string;
  theme: AppThemeMode;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  adminEmail,
}) => {
  if (!isOpen) return null;

  const mockAdminProfile: any = {
    uid: 'admin',
    email: adminEmail,
    firstName: 'Admin',
    friend: null,
    onboardingFriendAsked: true,
    rollingSummary: { recentStressors: [], whatHasHelped: [], recurringPatterns: [], lastSeverity: 'mild', summaryText: '' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-6xl h-[94vh] flex flex-col bg-[#0F172A] text-white rounded-3xl shadow-2xl border border-white/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between bg-[#1E293B]">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white">OttO Operations Command Center</h2>
            <p className="text-[11px] text-white/60">Admin Access: {adminEmail}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <AdminDashboardScreen adminProfile={mockAdminProfile} onSignOut={onClose} />
        </div>
      </div>
    </div>
  );
};
