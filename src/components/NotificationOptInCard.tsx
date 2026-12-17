import React, { useState } from 'react';
import { Bell, Sparkles, Check, X, ShieldCheck } from 'lucide-react';
import {
  requestNotificationPermission,
  sendImmediateTestNotification,
} from '../lib/notificationService.ts';
import type { NotificationPreferences, UserProfile } from '../types/index.ts';

interface NotificationOptInCardProps {
  userProfile: UserProfile;
  onUpdateNotifications: (prefs: NotificationPreferences) => Promise<void>;
  onDismiss: () => void;
}

export const NotificationOptInCard: React.FC<NotificationOptInCardProps> = ({
  userProfile,
  onUpdateNotifications,
  onDismiss,
}) => {
  const [loading, setLoading] = useState(false);
  const [enabledSuccess, setEnabledSuccess] = useState(false);

  const handleEnable = async () => {
    setLoading(true);
    try {
      const perm = await requestNotificationPermission();
      if (perm === 'granted') {
        setEnabledSuccess(true);
        await sendImmediateTestNotification();
        const currentPrefs = userProfile.notifications || {
          morningEnabled: true,
          morningTime: '08:00',
          eveningEnabled: true,
          eveningTime: '21:30',
        };
        await onUpdateNotifications({
          ...currentPrefs,
          permissionStatus: 'granted',
          promptDismissed: true,
        });
        setTimeout(() => {
          onDismiss();
        }, 3000);
      } else {
        // Denied or closed
        onDismiss();
      }
    } catch (err) {
      console.warn('Error enabling notifications:', err);
      onDismiss();
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async () => {
    const currentPrefs = userProfile.notifications || {
      morningEnabled: true,
      morningTime: '08:00',
      eveningEnabled: true,
      eveningTime: '21:30',
    };
    await onUpdateNotifications({
      ...currentPrefs,
      promptDismissed: true,
    });
    onDismiss();
  };

  if (enabledSuccess) {
    return (
      <div className="my-3 mx-2 p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 text-[#2C2825] shadow-sm animate-fade-in flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <Check className="w-4 h-4" />
        </div>
        <div>
          <span className="text-xs font-semibold text-emerald-900 block">Daily Check-Ins Active</span>
          <p className="text-[11px] text-emerald-800">
            Otto will quietly check in at 8:00 AM and 9:30 PM. You can adjust times in your Account anytime.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-3 mx-2 p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFC8] text-[#2C2825] shadow-xs animate-fade-in space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EDE3D3] flex items-center justify-center text-[#8C7355] shrink-0">
            <Bell className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-[#3B342C]">A Gentle Thought from Otto</span>
        </div>
        <button
          type="button"
          onClick={handleDecline}
          className="text-[#9A9084] hover:text-[#5E554B] p-1 rounded-lg cursor-pointer transition-colors"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-xs text-[#5E554B] leading-relaxed">
        "I really value having these conversations with you. Would you like me to quietly send you a gentle morning anchor at <strong>8:00 AM</strong> and an evening reflection at <strong>9:30 PM</strong>?"
      </p>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleEnable}
          disabled={loading}
          className="px-3.5 py-1.5 rounded-xl bg-[#8C7355] hover:bg-[#786146] text-white text-xs font-medium cursor-pointer transition-all shadow-xs flex items-center gap-1.5"
        >
          <Sparkles className="w-3 h-3" />
          <span>{loading ? 'Enabling...' : 'Yes, send gentle check-ins'}</span>
        </button>

        <button
          type="button"
          onClick={handleDecline}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD5C7] hover:border-[#8C7355] text-[#7F7569] hover:text-[#3B342C] text-xs font-medium cursor-pointer transition-colors"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
};
