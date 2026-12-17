import React, { useState } from 'react';
import {
  Bell,
  Sun,
  Moon,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
} from 'lucide-react';
import type { NotificationPreferences, UserProfile } from '../types/index.ts';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  getNotificationPermission,
  requestNotificationPermission,
  sendImmediateTestNotification,
  getDailyMorningMessage,
  getDailyEveningMessage,
} from '../lib/notificationService.ts';

interface NotificationsSettingsProps {
  userProfile: UserProfile;
  onUpdateNotifications: (prefs: NotificationPreferences) => Promise<void>;
}

export const NotificationsSettings: React.FC<NotificationsSettingsProps> = ({
  userProfile,
  onUpdateNotifications,
}) => {
  const currentPrefs: NotificationPreferences =
    userProfile.notifications || DEFAULT_NOTIFICATION_PREFERENCES;

  const [morningEnabled, setMorningEnabled] = useState(currentPrefs.morningEnabled ?? true);
  const [morningTime, setMorningTime] = useState(currentPrefs.morningTime || '08:00');
  const [eveningEnabled, setEveningEnabled] = useState(currentPrefs.eveningEnabled ?? true);
  const [eveningTime, setEveningTime] = useState(currentPrefs.eveningTime || '21:30');

  const [permStatus, setPermStatus] = useState<string>(getNotificationPermission());
  const [testSent, setTestSent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showTimeHelpers, setShowTimeHelpers] = useState(false);

  const savePrefs = async (newPrefs: Partial<NotificationPreferences>) => {
    setSaving(true);
    const updated: NotificationPreferences = {
      ...currentPrefs,
      morningEnabled,
      morningTime,
      eveningEnabled,
      eveningTime,
      ...newPrefs,
    };
    try {
      await onUpdateNotifications(updated);
    } catch (e) {
      console.warn('Failed saving notification preferences:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMorning = async () => {
    const nextVal = !morningEnabled;
    setMorningEnabled(nextVal);
    await savePrefs({ morningEnabled: nextVal });
  };

  const handleMorningTimeChange = async (time: string) => {
    setMorningTime(time);
    await savePrefs({ morningTime: time });
  };

  const handleToggleEvening = async () => {
    const nextVal = !eveningEnabled;
    setEveningEnabled(nextVal);
    await savePrefs({ eveningEnabled: nextVal });
  };

  const handleEveningTimeChange = async (time: string) => {
    setEveningTime(time);
    await savePrefs({ eveningTime: time });
  };

  const handleRequestPermission = async () => {
    const res = await requestNotificationPermission();
    setPermStatus(res);
    if (res === 'granted') {
      await sendImmediateTestNotification();
      setTestSent(true);
      setTimeout(() => setTestSent(false), 4000);
    }
  };

  const handleSendTest = async () => {
    const ok = await sendImmediateTestNotification();
    if (ok) {
      setTestSent(true);
      setTimeout(() => setTestSent(false), 4000);
    } else {
      const res = await requestNotificationPermission();
      setPermStatus(res);
    }
  };

  const morningPreview = getDailyMorningMessage(userProfile.firstName);
  const eveningPreview = getDailyEveningMessage(userProfile.firstName);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#EDE4D6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EDE3D3] flex items-center justify-center text-[#8C7355] shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#3B342C]">Daily Gentle Check-Ins</h4>
            <p className="text-xs text-[#7F7569]">
              Quiet anchors at the start and end of your day. No spam, no guilt-trips.
            </p>
          </div>
        </div>

        {/* Permission Status Pill */}
        {permStatus === 'granted' ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Active on this device
          </span>
        ) : permStatus === 'denied' ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-700">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            Blocked in browser
          </span>
        ) : (
          <button
            type="button"
            onClick={handleRequestPermission}
            className="px-3 py-1.5 rounded-xl bg-[#8C7355] hover:bg-[#786146] text-white text-xs font-medium cursor-pointer transition-colors shadow-xs"
          >
            Enable Device Alerts
          </button>
        )}
      </div>

      {/* Morning Anchor Card */}
      <div className="p-4 rounded-2xl border border-[#EFE9DF] bg-white space-y-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600">
              <Sun className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#2C2825]">Morning Anchor</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100/70 text-amber-800 font-medium">
                  Default 8:00 AM
                </span>
              </div>
              <p className="text-[11px] text-[#7F7569]">
                Gentle grounding thought before your day rushes in.
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            onClick={handleToggleMorning}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              morningEnabled ? 'bg-[#8C7355]' : 'bg-[#E5DFD5]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                morningEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {morningEnabled && (
          <div className="pt-2 border-t border-[#F2ECE1] space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-medium text-[#5E554B] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8C7355]" />
                Scheduled Morning Time:
              </label>
              <input
                type="time"
                value={morningTime}
                onChange={(e) => handleMorningTimeChange(e.target.value)}
                className="px-2.5 py-1 text-xs font-mono font-medium rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] text-[#3B342C] focus:outline-none focus:ring-1 focus:ring-[#8C7355]"
              />
            </div>

            {/* Daily Message Preview */}
            <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFE9DF] text-[11px] text-[#63594F] flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#3B342C] block mb-0.5">Today's Morning Thought:</span>
                <span className="italic">"{morningPreview.body}"</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Evening Reflection Card */}
      <div className="p-4 rounded-2xl border border-[#EFE9DF] bg-white space-y-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200/60 flex items-center justify-center text-indigo-600">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#2C2825]">Evening Reflection</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100/70 text-indigo-800 font-medium">
                  Default 9:30 PM
                </span>
              </div>
              <p className="text-[11px] text-[#7F7569]">
                Safe space to unpack the day and leave worries outside before sleep.
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            onClick={handleToggleEvening}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              eveningEnabled ? 'bg-[#8C7355]' : 'bg-[#E5DFD5]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                eveningEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {eveningEnabled && (
          <div className="pt-2 border-t border-[#F2ECE1] space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-medium text-[#5E554B] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8C7355]" />
                Scheduled Evening Time:
              </label>
              <input
                type="time"
                value={eveningTime}
                onChange={(e) => handleEveningTimeChange(e.target.value)}
                className="px-2.5 py-1 text-xs font-mono font-medium rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] text-[#3B342C] focus:outline-none focus:ring-1 focus:ring-[#8C7355]"
              />
            </div>

            {/* Daily Message Preview */}
            <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFE9DF] text-[11px] text-[#63594F] flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#3B342C] block mb-0.5">Tonight's Evening Check-In:</span>
                <span className="italic">"{eveningPreview.body}"</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Test Notification Action */}
      <div className="p-3.5 rounded-2xl bg-[#FBF9F6] border border-[#EDE4D6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-[#3B342C] block">Verify Device Alerts</span>
          <span className="text-[11px] text-[#7F7569]">
            Tap to test how Otto's gentle ping looks and feels on this screen.
          </span>
        </div>

        <button
          type="button"
          onClick={handleSendTest}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#DDD5C7] hover:border-[#8C7355] text-[#3B342C] text-xs font-medium cursor-pointer transition-all shadow-2xs hover:bg-[#FAF8F5]"
        >
          <Send className="w-3 h-3 text-[#8C7355]" />
          <span>Send Test Alert</span>
        </button>
      </div>

      {testSent && (
        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Test alert dispatched! Check your notification tray or banner.</span>
        </div>
      )}

      {/* Philosophy Footnote */}
      <p className="text-[11px] text-[#9A9084] leading-relaxed italic text-center px-2">
        "Otto reaches out to sit with you, never to demand your attention. You can adjust times or turn check-ins off at any moment."
      </p>
    </div>
  );
};
