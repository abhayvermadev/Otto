import React from 'react';
import {
  X,
  User,
  Heart,
  Crown,
  BookOpen,
  LifeBuoy,
  Palette,
  FileText,
  ShieldCheck,
  Shield,
  Info,
  LogOut,
  ChevronRight,
  Sparkles,
  Moon,
  Sun,
  Check,
  Bell,
  Instagram,
  Star,
  ExternalLink,
  Smartphone,
  Mic,
  MicOff,
} from 'lucide-react';
import type { UserProfile, FriendContact } from '../types/index.ts';
import { OttoLogo } from './OttoLogo.tsx';

export type AppThemeMode = 'twilight_purple' | 'midnight_blue' | 'day_linen';

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  activeFriends?: FriendContact[];
  currentTheme: AppThemeMode;
  onSelectTheme: (theme: AppThemeMode) => void;
  calmingWallpaperEnabled?: boolean;
  onToggleCalmingWallpaper?: () => void;
  onToggleVoiceReplies?: () => void;
  onOpenAccount: (tab?: 'profile' | 'friends' | 'notifications' | 'privacy' | 'insights') => void;
  onOpenFriends: () => void;
  onOpenPremium?: () => void;
  onOpenUpgrade?: () => void;
  onOpenSelfHelp: () => void;
  onOpenCrisis?: () => void;
  onOpenCrisisModal?: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenAbout: () => void;
  onOpenSupport?: () => void;
  onOpenAdmin?: () => void;
  onOpenZenFlowTea?: () => void;
  onOpenArticle?: (slug: string) => void;
  onSignOut: () => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  isOpen,
  onClose,
  userProfile,
  activeFriends = [],
  currentTheme,
  onSelectTheme,
  calmingWallpaperEnabled = true,
  onToggleCalmingWallpaper,
  onToggleVoiceReplies,
  onOpenAccount,
  onOpenFriends,
  onOpenPremium,
  onOpenUpgrade,
  onOpenSelfHelp,
  onOpenCrisis,
  onOpenCrisisModal,
  onOpenTerms,
  onOpenPrivacy,
  onOpenAbout,
  onOpenSupport,
  onOpenAdmin,
  onOpenZenFlowTea,
  onOpenArticle,
  onSignOut,
}) => {
  if (!isOpen) return null;

  const isDark = currentTheme === 'twilight_purple' || currentTheme === 'midnight_blue';
  const isPremium = Boolean(userProfile?.subscription?.isPremium);
  const isAdmin = userProfile?.email?.trim().toLowerCase() === 'abhayverma2951@gmail.com';
  const safeFriends = Array.isArray(activeFriends)
    ? activeFriends
    : Array.isArray(userProfile?.friends)
    ? userProfile.friends
    : userProfile?.friend
    ? [userProfile.friend]
    : [];
  const friendsCount = safeFriends.length;
  const triggerCrisis = onOpenCrisisModal || onOpenCrisis || (() => {});
  const triggerPremium = onOpenUpgrade || onOpenPremium || (() => {});

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Backdrop tap to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Container */}
      <div
        className={`relative w-full max-w-sm sm:max-w-md h-full flex flex-col shadow-2xl transition-all duration-300 font-['Plus_Jakarta_Sans',sans-serif] z-10 overscroll-contain ${
          isDark
            ? currentTheme === 'twilight_purple'
              ? 'bg-[#1F1528] text-[#F3EDF8] border-l border-white/10'
              : 'bg-[#1B273E] text-[#F0F5FA] border-l border-white/10'
            : 'bg-[#FAF8F5] text-[#2C2620] border-l border-[#EBE3D8]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header with Close Button */}
        <div
          className={`px-5 pt-[calc(var(--safe-top,0px)+1rem)] pb-4 flex items-center justify-between border-b shrink-0 ${
            isDark ? 'border-white/10' : 'border-[#EAE3D6] bg-white'
          }`}
        >
          <div className="flex items-center gap-3">
            {/* Exact Emblem matching design and reactive to current theme */}
            <OttoLogo theme={currentTheme} size="md" />
            <div>
              <h2 className="text-sm font-bold tracking-tight">Menu</h2>
              <p className={`text-[11px] ${isDark ? 'text-white/60' : 'text-[#7D7061]'}`}>
                Everything in one calm place
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isDark ? 'hover:bg-white/10 text-white/70' : 'hover:bg-[#EFE9DF] text-[#7A6E60]'
            }`}
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* User Profile Mini Card */}
          <div
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between shadow-2xs ${
              isDark
                ? 'bg-white/5 border-white/10 hover:bg-white/10'
                : 'bg-white border-[#E6DECة border-[#E8E1D5] hover:bg-[#F9F6F1]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                  isDark ? 'bg-purple-400/20 text-purple-200' : 'bg-[#F2EAE0] text-[#6E5A44]'
                }`}
              >
                {userProfile.firstName ? userProfile.firstName.charAt(0).toUpperCase() : 'O'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold truncate">
                    {userProfile.firstName || 'Friend'}
                  </h3>
                  {isPremium && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      Plus
                    </span>
                  )}
                </div>
                <p className={`text-xs truncate ${isDark ? 'text-white/60' : 'text-[#786E61]'}`}>
                  {userProfile.email || userProfile.phoneNumber || 'Tap to edit profile & tone'}
                </p>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 shrink-0 ${isDark ? 'text-white/40' : 'text-[#A09384]'}`} />
          </div>

          {/* Core Tools Section */}
          <div className="space-y-2">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                isDark ? 'text-white/50' : 'text-[#8A7C6E]'
              }`}
            >
              Essential Tools
            </span>

            {/* Otto Plus - Positioned on the top of Essential Tools */}
            <button
              type="button"
              id="menu-otto-plus-btn"
              onClick={() => {
                onClose();
                triggerPremium();
              }}
              className={`w-full p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left shadow-2xs ${
                isDark
                  ? 'bg-amber-400/10 border-amber-400/25 hover:bg-amber-400/18 text-amber-200'
                  : 'bg-[#FDFBF7] border-[#EEDFC6] hover:bg-[#FAF4E8] text-[#6E4B17]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 flex items-center justify-center text-amber-500">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>Otto Plus</span>
                    {isPremium && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-semibold bg-amber-500/20 text-amber-600 dark:text-amber-300">
                        Active
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-amber-200/70' : 'text-[#84632E]'}`}>
                    {isPremium ? 'Your journey & weekly reflections' : 'Upgrade to Otto Plus & personal growth'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 opacity-70" />
            </button>

            {/* Self-Help CBT Tools */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSelfHelp();
              }}
              className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                isDark
                  ? 'bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/18 text-[#E2D4F6]'
                  : 'bg-[#FBF5FF] border-[#E9D5FA] hover:bg-[#F5EAFF] text-[#551A8B]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Self-Help &amp; CBT Tools</div>
                  <div className={`text-[11px] ${isDark ? 'text-purple-200/70' : 'text-[#7030A0]'}`}>
                    5-4-3-2-1 Grounding, Body Scan, Worry Box
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 opacity-70" />
            </button>

            {/* Mental Health Guides & Articles */}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenArticle) {
                  onOpenArticle('free-ai-emotional-support-india');
                } else {
                  window.history.pushState({}, '', '/free-ai-emotional-support-india');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                isDark
                  ? 'bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/18 text-[#FDE68A]'
                  : 'bg-[#FFFDF5] border-[#FDE68A] hover:bg-[#FEF9C3] text-[#78350F]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Mental Health Guides &amp; Overthinking</div>
                  <div className={`text-[11px] ${isDark ? 'text-amber-200/70' : 'text-[#92400E]'}`}>
                    Clinically reviewed coping articles &amp; safety
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 opacity-70" />
            </button>

            {/* Safe Friends */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFriends();
              }}
              className={`w-full p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                isDark
                  ? 'bg-white/5 border-white/10 hover:bg-white/10'
                  : 'bg-white border-[#E8E1D5] hover:bg-[#F9F6F1]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-[#EBF7EE] text-[#2F7E40]'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Safe Friends &amp; Emergency Circle</div>
                  <div className={`text-[11px] ${isDark ? 'text-white/60' : 'text-[#786E61]'}`}>
                    {friendsCount > 0 ? `${friendsCount} trusted friend(s) saved` : 'Add your safe friend'}
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-[#A09384]'}`} />
            </button>

            {/* Daily Check-Ins & Push Notifications */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount('notifications');
              }}
              className={`w-full p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                isDark
                  ? 'bg-white/5 border-white/10 hover:bg-white/10'
                  : 'bg-white border-[#E8E1D5] hover:bg-[#F9F6F1]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-[#FAF2E6] text-[#A67528]'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>Daily Check-Ins</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-white/60' : 'text-[#786E61]'}`}>
                    8:00 AM &amp; 9:30 PM alerts (customizable)
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-[#A09384]'}`} />
            </button>

            {/* Crisis Helplines */}
            <button
              type="button"
              onClick={() => {
                onClose();
                triggerCrisis();
              }}
              className="w-full p-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/15 text-rose-300 transition-all cursor-pointer flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-400">
                  <LifeBuoy className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-rose-400">24/7 Crisis Support &amp; Helplines</div>
                  <div className="text-[11px] text-rose-300/80">Tele-MANAS (14416), 988, Vandrevala</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-[10px] font-bold text-rose-300">
                Help
              </span>
            </button>

            {/* Restricted Admin Command Center - ONLY visible to abhayverma2951@gmail.com */}
            {isAdmin && (
              <button
                id="menu-admin-command-center-btn"
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenAdmin) onOpenAdmin();
                }}
                className={`w-full p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                  isDark
                    ? 'bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-600/20 border-amber-400/40 hover:border-amber-400/70 text-amber-100 shadow-md shadow-amber-500/10'
                    : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300 hover:border-amber-400 text-amber-900 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/30 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-inner">
                    <Shield className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold">Admin Dashboard</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-400/30 text-amber-300 border border-amber-400/40 uppercase tracking-wider">
                        Admin
                      </span>
                    </div>
                    <div className={`text-[11px] ${isDark ? 'text-amber-200/70' : 'text-amber-800/70'}`}>
                      Users, Installs &amp; Live INR Costs
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-80 text-amber-400" />
              </button>
            )}
          </div>

          {/* Color Psychology & Calming Atmosphere Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  isDark ? 'text-white/50' : 'text-[#8A7C6E]'
                }`}
              >
                Color Psychology Atmosphere
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {/* Psychological Soft Purple */}
              <button
                type="button"
                onClick={() => onSelectTheme('twilight_purple')}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                  currentTheme === 'twilight_purple'
                    ? 'border-purple-400 bg-purple-500/20 ring-2 ring-purple-400/40'
                    : isDark
                    ? 'border-white/10 bg-white/5 hover:bg-white/10'
                    : 'border-[#E6E0D5] bg-white hover:bg-[#F7F3EC]'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#53396B] to-[#251A30] border border-purple-300/40 flex items-center justify-center">
                  {currentTheme === 'twilight_purple' && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className="text-[10px] font-bold leading-tight">Soft Purple</span>
                <span className={`text-[8.5px] leading-none ${isDark ? 'text-white/50' : 'text-[#8C7E70]'}`}>
                  Calms anxiety
                </span>
              </button>

              {/* Midnight Blue (Default) */}
              <button
                type="button"
                onClick={() => onSelectTheme('midnight_blue')}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                  currentTheme === 'midnight_blue'
                    ? 'border-sky-400 bg-sky-500/20 ring-2 ring-sky-400/40'
                    : isDark
                    ? 'border-white/10 bg-white/5 hover:bg-white/10'
                    : 'border-[#E6E0D5] bg-white hover:bg-[#F7F3EC]'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#28437D] to-[#121B2D] border border-sky-300/40 flex items-center justify-center">
                  {currentTheme === 'midnight_blue' && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className="text-[10px] font-bold leading-tight">Midnight</span>
                <span className={`text-[8.5px] leading-none ${isDark ? 'text-white/50' : 'text-[#8C7E70]'}`}>
                  Deep focus
                </span>
              </button>

              {/* Warm Daylight */}
              <button
                type="button"
                onClick={() => onSelectTheme('day_linen')}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                  currentTheme === 'day_linen'
                    ? 'border-[#B8966C] bg-[#F7F0E6] ring-2 ring-[#B8966C]/40 text-[#3C3228]'
                    : isDark
                    ? 'border-white/10 bg-white/5 hover:bg-white/10'
                    : 'border-[#E6E0D5] bg-white hover:bg-[#F7F3EC]'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#EFEAE2] border border-[#DDD3C4] flex items-center justify-center">
                  {currentTheme === 'day_linen' && <Check className="w-3 h-3 text-[#5A452D]" />}
                </div>
                <span className="text-[10px] font-bold leading-tight">Daylight</span>
                <span className={`text-[8.5px] leading-none ${isDark ? 'text-white/50' : 'text-[#8C7E70]'}`}>
                  Warm linen
                </span>
              </button>
            </div>

            {/* Calming Wallpaper Pattern Toggle */}
            {onToggleCalmingWallpaper && (
              <div
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  isDark
                    ? 'border-white/10 bg-white/5'
                    : 'border-[#E6E0D5] bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isDark ? 'bg-sky-400/20 text-sky-300' : 'bg-[#F2ECE3] text-[#635343]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">Calming Background Wallpaper</div>
                    <div className={`text-[10px] ${isDark ? 'text-white/60' : 'text-[#7D7061]'}`}>
                      Subtle botanical &amp; nervous system soothing motifs
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleCalmingWallpaper}
                  aria-label="Toggle calming wallpaper"
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    calmingWallpaperEnabled
                      ? isDark
                        ? 'bg-sky-500'
                        : 'bg-[#5B4633]'
                      : isDark
                      ? 'bg-white/20'
                      : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      calmingWallpaperEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}

            {/* OttO Voice Messages & Audio Replies Toggle */}
            {onToggleVoiceReplies && (
              <div
                className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                  isDark ? 'border-white/10 bg-white/5' : 'border-[#E6E0D5] bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      userProfile?.personalDetails?.prefersTextOnly
                        ? isDark
                          ? 'bg-amber-400/20 text-amber-300'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                        : isDark
                        ? 'bg-purple-400/20 text-purple-300'
                        : 'bg-[#EDE9FE] text-[#6D28D9]'
                    }`}
                  >
                    {userProfile?.personalDetails?.prefersTextOnly ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">OttO Voice Messages</div>
                    <div className={`text-[10px] ${isDark ? 'text-white/60' : 'text-[#7D7061]'}`}>
                      {userProfile?.personalDetails?.prefersTextOnly
                        ? 'Text Only mode active (voice notes blocked)'
                        : 'Calming audio voice notes allowed'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  id="menu-voice-replies-toggle"
                  onClick={onToggleVoiceReplies}
                  aria-label="Toggle voice replies"
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    !userProfile?.personalDetails?.prefersTextOnly
                      ? isDark
                        ? 'bg-purple-500'
                        : 'bg-[#6D28D9]'
                      : isDark
                      ? 'bg-white/20'
                      : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      !userProfile?.personalDetails?.prefersTextOnly ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Community & OttO Support Section */}
          <div className="space-y-2 pt-1">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                isDark ? 'text-white/50' : 'text-[#8A7C6E]'
              }`}
            >
              Community &amp; Love
            </span>

            {/* Support OttO (Approach B - Preset contributions Rs 49, 99, 149, 249 or custom) */}
            <button
              type="button"
              id="menu-support-otto-btn"
              onClick={() => {
                onClose();
                if (onOpenSupport) onOpenSupport();
              }}
              className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left shadow-2xs group ${
                isDark
                  ? 'bg-rose-500/10 border-rose-500/25 hover:bg-rose-500/18 text-rose-200'
                  : 'bg-[#FFF8F6] border-[#FBD6CF] hover:bg-[#FDEFEB] text-[#8C2E1F]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-500 group-hover:scale-105 transition-transform">
                  <Heart className="w-4 h-4 fill-rose-500" />
                </div>
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>Keep OttO Free &amp; Ad-Free</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-600 dark:text-rose-300">
                      Support
                    </span>
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-rose-200/70' : 'text-[#A64A3B]'}`}>
                    Chai, server spark, and care for people in distress
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Zen Flow Stress Relief Green Tea (Once Upon A Tea) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenZenFlowTea) onOpenZenFlowTea();
              }}
              className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left shadow-2xs group ${
                isDark
                  ? 'bg-amber-500/10 border-amber-500/25 hover:bg-amber-500/18 text-amber-200'
                  : 'bg-[#FCF9F3] border-[#EBDCC8] hover:bg-[#F6EFE2] text-[#423321]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-base group-hover:scale-105 transition-transform ${
                    isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-[#EFE4D2] text-[#7A5B36]'
                  }`}
                >
                  🫖
                </div>
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>Zen Flow Stress Relief Tea</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-700 dark:text-amber-300">
                      Ritual
                    </span>
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-amber-200/70' : 'text-[#7A6956]'}`}>
                    Once Upon A Tea • Tulsi, lavender & chamomile in muslin bags
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Follow on Instagram */}
            <a
              href="https://instagram.com/meetotto.in"
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                isDark
                  ? 'bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-pink-500/20 hover:border-pink-500/40 text-pink-200'
                  : 'bg-gradient-to-r from-[#FFF5F8] to-[#FAF5FF] border-[#F2D7E3] hover:border-[#E8BDD2] text-[#692144]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-xs">
                  <Instagram className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>Follow @meetotto.in</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </div>
                  <div className={`text-[11px] ${isDark ? 'text-pink-200/70' : 'text-[#873C60]'}`}>
                    Daily gentle nudges, calm comics &amp; updates
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 opacity-60" />
            </a>
          </div>

          {/* Legal & Must-Have Info Section */}
          <div className="space-y-1.5 pt-2">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                isDark ? 'text-white/50' : 'text-[#8A7C6E]'
              }`}
            >
              Information &amp; Safety
            </span>

            {/* Terms & Conditions */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTerms();
              }}
              className={`w-full p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-left text-xs ${
                isDark
                  ? 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                  : 'bg-white border-[#E8E1D5] hover:bg-[#F9F6F1] text-[#4A3E31]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-3.5 h-3.5 opacity-70" />
                <span>Terms &amp; Conditions</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </button>

            {/* Privacy Policy */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrivacy();
              }}
              className={`w-full p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-left text-xs ${
                isDark
                  ? 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                  : 'bg-white border-[#E8E1D5] hover:bg-[#F9F6F1] text-[#4A3E31]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-3.5 h-3.5 opacity-70" />
                <span>Privacy Policy &amp; Data Protection</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </button>

            {/* About Otto */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAbout();
              }}
              className={`w-full p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-left text-xs ${
                isDark
                  ? 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                  : 'bg-white border-[#E8E1D5] hover:bg-[#F9F6F1] text-[#4A3E31]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Info className="w-3.5 h-3.5 opacity-70" />
                <span>About Otto (&ldquo;Here for now&rdquo;)</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </button>
          </div>
        </div>

        {/* Footer with Sign Out: Padded above Android virtual navigation buttons (Back, Home, Recents) */}
        <div
          className={`px-4 pt-3.5 pb-[calc(var(--safe-bottom,0px)+1rem)] border-t flex items-center justify-between shrink-0 ${
            isDark ? 'border-white/10 bg-white/5' : 'border-[#EAE3D6] bg-white'
          }`}
        >
          <div className="text-[11px] opacity-60">
            OttO • v2.4
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isDark
                ? 'bg-white/10 hover:bg-white/20 text-white/80'
                : 'bg-[#F2ECE1] hover:bg-[#E9E1D3] text-[#5C4D3E]'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
