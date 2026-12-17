import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  Heart,
  MessageCircle,
  Loader2,
  Phone,
  AlertTriangle,
  RefreshCw,
  Crown,
  Mic,
  MicOff,
  Square,
  Volume2,
  BookOpen,
  MoreVertical,
  LifeBuoy,
} from 'lucide-react';
import type {
  UserProfile,
  ChatMessage,
  FriendContact,
  RollingSummary,
  UserPersonalDetails,
  PremiumTierPlan,
  PremiumSubscription,
  VoiceNoteData,
  NotificationPreferences,
} from '../types/index.ts';
import { getVoiceMessageLimit } from '../types/index.ts';
import {
  updateFriendContact,
  updateUserFriends,
  updateUserPersonalDetails,
  markOnboardingFriendAsked,
  updateRollingSummary,
  updateUserSubscription,
  incrementVoiceMessagesUsed,
  updateUserNotifications,
  isVoiceOptOutRequested,
} from '../lib/userService.ts';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  evaluateScheduledNotification,
  showLocalNotification,
  getNotificationPermission,
} from '../lib/notificationService.ts';
import { HelpMeSayThisCard } from './HelpMeSayThisCard.tsx';
import { CrisisResourcesCard } from './CrisisResourcesCard.tsx';
import { GroundingBubble } from './GroundingBubble.tsx';
import { FriendModal } from './FriendModal.tsx';
import { AccountModal } from './AccountModal.tsx';
import { PremiumModal } from './PremiumModal.tsx';
import { SelfHelpLibraryModal } from './SelfHelpLibraryModal.tsx';
import { MenuDrawer, type AppThemeMode } from './MenuDrawer.tsx';
import { TermsModal } from './TermsModal.tsx';
import { PrivacyModal } from './PrivacyModal.tsx';
import { AboutModal } from './AboutModal.tsx';
import { SupportOttOModal } from './SupportOttOModal.tsx';
import { ZenFlowTeaCard } from './ZenFlowTeaCard.tsx';
import { ZenFlowTeaModal } from './ZenFlowTeaModal.tsx';
import { HarmToOthersSafetyCard } from './HarmToOthersSafetyCard.tsx';
import { SomaticDeescalationModal } from './SomaticDeescalationModal.tsx';
import { NotificationOptInCard } from './NotificationOptInCard.tsx';
import { CrisisHelplineModal } from './CrisisHelplineModal.tsx';
import { AdminDashboardModal } from './AdminDashboardModal.tsx';
import { PaymentGratitudeModal, type PaymentGratitudeData } from './PaymentGratitudeModal.tsx';
import { OttoLogo } from './OttoLogo.tsx';
import { soundscapeEngine } from '../lib/ambientSound.ts';
import { TypingIndicator } from './TypingIndicator.tsx';
import { VoiceNotePlayer } from './VoiceNotePlayer.tsx';
import { CalmingDoodlePattern } from './CalmingDoodlePattern.tsx';
import { cleanRepeatedSpeech } from '../lib/speechDeduplicator.ts';
import { prefetchVoiceAudio } from '../services/audioCache.ts';
import { checkDangerKeywords } from '../services/safetyService.ts';
import { verifyCashfreeOrderDirect } from '../services/cashfreeService.ts';

import { getApiBaseUrl } from '../services/apiConfig';
import { generateClientOttoReply } from '../services/clientGeminiService';

/**
 * Ensures message text never displays raw JSON or internal metadata to the user.
 * If any raw JSON payload or syntax leaks through, cleanly extracts the human reply string.
 */
function formatMessageText(text: string): string {
  if (!text) return '';
  const trimmed = text.trim();
  // Check if text looks like raw or broken JSON
  if (
    trimmed.startsWith('{') ||
    trimmed.includes('"reply":') ||
    trimmed.includes('"severity":') ||
    trimmed.includes('"voiceNoteTranscript":') ||
    trimmed.includes('"action":')
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
        return parsed.reply.trim();
      }
    } catch {
      // Regex extraction fallback
      const match = trimmed.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      if (match && match[1]) {
        return match[1]
          .replace(/\\"/g, '"')
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '')
          .replace(/\\t/g, ' ')
          .replace(/\\\\/g, '\\');
      }
    }
  }
  return text;
}

interface ChatScreenProps {
  userProfile: UserProfile;
  onSignOut: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  userProfile,
  onSignOut,
  onUpdateProfile,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSeverity, setCurrentSeverity] = useState<'mild' | 'sustained' | 'severe'>(
    userProfile.rollingSummary?.lastSeverity || 'mild'
  );
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [isSelfHelpModalOpen, setIsSelfHelpModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState(false);
  const [isDeescalationModalOpen, setIsDeescalationModalOpen] = useState(false);
  const [isSafetyChatLocked, setIsSafetyChatLocked] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isGratitudeModalOpen, setIsGratitudeModalOpen] = useState(false);
  const [gratitudeData, setGratitudeData] = useState<PaymentGratitudeData | null>(null);
  const [isZenFlowTeaModalOpen, setIsZenFlowTeaModalOpen] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState<'profile' | 'friends' | 'notifications' | 'privacy' | 'insights'>('profile');
  const [notificationPromptDismissed, setNotificationPromptDismissed] = useState(false);

  const isAdmin = userProfile?.email?.trim().toLowerCase() === 'abhayverma2951@gmail.com';

  // Detect Cashfree payment return_url parameter (e.g. ?cf_order_id=... or ?order_id=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const cfOrderId = urlParams.get('cf_order_id') || urlParams.get('order_id');
      if (cfOrderId) {
        verifyCashfreeOrderDirect(cfOrderId).then((res) => {
          if (res.isPaid) {
            setGratitudeData({
              orderId: cfOrderId,
              amount: res.orderAmount || 0,
              userName: userProfile.firstName || userProfile.personalDetails?.name || 'Friend',
              timestamp: new Date().toISOString(),
            });
            setIsGratitudeModalOpen(true);
          }
        });
        // Clean URL parameter without page refresh
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch (e) {
      console.error('Error checking return order url:', e);
    }
  }, [userProfile]);

  // Listen for #admin or ?admin=true url trigger for admin
  useEffect(() => {
    if (typeof window !== 'undefined' && isAdmin) {
      const isHashAdmin = window.location.hash === '#admin';
      const isQueryAdmin = new URLSearchParams(window.location.search).get('admin') === 'true';
      if (isHashAdmin || isQueryAdmin) {
        setIsAdminModalOpen(true);
      }
    }
  }, [isAdmin]);

  // Real-time telemetry heartbeat on launch
  useEffect(() => {
    if (userProfile?.uid) {
      const hasLaunched = localStorage.getItem('otto_installed_flag');
      const isFirstLaunch = !hasLaunched;
      if (isFirstLaunch) {
        localStorage.setItem('otto_installed_flag', 'true');
      }
      const isAndroid = /android/i.test(navigator.userAgent) || ('Capacitor' in window);
      const isPwa = window.matchMedia('(display-mode: standalone)').matches;
      const platform = isAndroid ? 'android' : isPwa ? 'pwa' : 'web';

      fetch(`${getApiBaseUrl()}/api/telemetry/heartbeat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userProfile.uid,
          userEmail: userProfile.email,
          userName: userProfile.firstName,
          authProvider: userProfile.email?.includes('@gmail.com')
            ? 'google'
            : userProfile.email?.includes('@phone.otto')
            ? 'phone'
            : 'email',
          platform,
          isFirstLaunch,
        }),
      }).catch(() => {});
    }
  }, [userProfile?.uid]);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);
  const voiceBaseTextRef = useRef<string>('');

  // Check if current hour is 9:00 PM (21:00) to 6:00 AM (06:00)
  const isNightHour = () => {
    const hour = new Date().getHours();
    return hour >= 21 || hour < 6;
  };

  // Theme selection: Midnight Blue is the default color theme for the app
  const [currentTheme, setCurrentTheme] = useState<AppThemeMode>(() => {
    const savedTheme = localStorage.getItem('otto_theme_mode') as AppThemeMode | null;
    if (savedTheme && ['midnight_blue', 'twilight_purple', 'day_linen'].includes(savedTheme)) {
      return savedTheme;
    }
    const legacyNight = localStorage.getItem('otto_night_mode');
    if (legacyNight !== null) {
      return legacyNight === 'true' ? 'midnight_blue' : 'day_linen';
    }
    return 'midnight_blue';
  });

  // Calming doodle wallpaper pattern (WhatsApp style background)
  const [calmingWallpaperEnabled, setCalmingWallpaperEnabled] = useState<boolean>(() => {
    return localStorage.getItem('otto_calming_wallpaper') !== 'false';
  });

  const handleToggleCalmingWallpaper = () => {
    setCalmingWallpaperEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('otto_calming_wallpaper', String(next));
      return next;
    });
  };

  const handleToggleVoiceReplies = () => {
    const currentlyPrefersText = Boolean(userProfile.personalDetails?.prefersTextOnly);
    const nextPrefersText = !currentlyPrefersText;
    const updatedDetails = {
      ...(userProfile.personalDetails || {}),
      prefersTextOnly: nextPrefersText,
    };
    const updatedProfile: UserProfile = {
      ...userProfile,
      personalDetails: updatedDetails,
    };
    onUpdateProfile(updatedProfile);
    if (userProfile.uid) {
      updateUserPersonalDetails(userProfile.uid, { prefersTextOnly: nextPrefersText }).catch(
        (e) => console.warn('Failed to persist voice toggle in firestore:', e)
      );
    }
  };

  const isNightMode = currentTheme !== 'day_linen';
  const isPurpleTheme = currentTheme === 'twilight_purple';
  const isMidnightBlue = currentTheme === 'midnight_blue';

  const handleSelectTheme = (theme: AppThemeMode) => {
    setCurrentTheme(theme);
    localStorage.setItem('otto_theme_mode', theme);
    localStorage.setItem('otto_night_mode', String(theme !== 'day_linen'));
  };

  // Stop any lingering ambient audio
  useEffect(() => {
    soundscapeEngine.stop();
  }, []);

  const handleToggleNightMode = () => {
    handleSelectTheme(isNightMode ? 'day_linen' : 'midnight_blue');
  };

  // Count available friends
  const activeFriends: FriendContact[] =
    userProfile.friends && userProfile.friends.length > 0
      ? userProfile.friends
      : userProfile.friend
      ? [userProfile.friend]
      : [];
  const friendsCount = activeFriends.length;
  const userMessageCount = messages.filter((m) => m.role === 'user').length;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Inactivity gentle check-in: If user doesn't respond for 90 seconds after an emotional turn
  useEffect(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (messages.length < 2) return; // Only after active conversation begins
    const lastMsg = messages[messages.length - 1];

    if (
      lastMsg.role === 'model' &&
      !lastMsg.text.includes('Just checking in') &&
      !lastMsg.text.includes('no pressure at all')
    ) {
      idleTimerRef.current = setTimeout(() => {
        setMessages((prev) => {
          if (prev.length === 0) return prev;
          const currentLast = prev[prev.length - 1];
          // Trigger only if user hasn't sent a message in the meantime
          if (currentLast.id === lastMsg.id) {
            const checkInMsg: ChatMessage = {
              id: `msg-idle-${Date.now()}`,
              role: 'model',
              text: "Just checking in on you... still right here whenever you're ready, no pressure at all.",
              createdAt: Date.now(),
              severityTag: 'mild',
              action: 'none',
            };
            return [...prev, checkInMsg];
          }
          return prev;
        });
      }, 90000); // 1.5 minutes (90 seconds)
    }

    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
  }, [messages]);

  // Initialize conversation with warm, direct, comforting greeting
  useEffect(() => {
    const greetingText = userProfile.firstName
      ? `Hey ${userProfile.firstName}. I'm right here with you. What's on your mind today?`
      : "Hey. I'm right here with you. What's on your mind today?";

    const startMsg: ChatMessage = {
      id: 'msg-init-start',
      role: 'model',
      text: greetingText,
      createdAt: Date.now(),
      severityTag: 'mild',
      action: 'none',
    };
    setMessages([startMsg]);
  }, [userProfile.firstName]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSaveFriendModal = async (friend: FriendContact | null) => {
    await updateFriendContact(userProfile.uid, friend);
    const updated = {
      ...userProfile,
      friend,
      onboardingFriendAsked: true,
    };
    onUpdateProfile(updated);
  };

  const handleUpdateFriends = async (updatedFriends: FriendContact[]) => {
    await updateUserFriends(userProfile.uid, updatedFriends);
    const primary = updatedFriends.find((f) => f.isDefault) || updatedFriends[0] || null;
    onUpdateProfile({
      ...userProfile,
      friends: updatedFriends,
      friend: primary,
      onboardingFriendAsked: updatedFriends.length > 0 || userProfile.onboardingFriendAsked,
    });
  };

  const handleUpdatePersonalDetails = async (details: UserPersonalDetails) => {
    await updateUserPersonalDetails(userProfile.uid, details);
    onUpdateProfile({
      ...userProfile,
      firstName: details.name?.trim() || userProfile.firstName,
      personalDetails: details,
    });
  };

  const handleUpdateNotifications = async (prefs: NotificationPreferences) => {
    await updateUserNotifications(userProfile.uid, prefs);
    onUpdateProfile({
      ...userProfile,
      notifications: prefs,
    });
  };

  // Background evaluation for daily scheduled 8:00 AM & 9:30 PM notifications
  useEffect(() => {
    const checkSchedule = async () => {
      const prefs = userProfile.notifications || DEFAULT_NOTIFICATION_PREFERENCES;
      const scheduled = evaluateScheduledNotification(prefs, userProfile.firstName);
      if (scheduled) {
        // Dispatch browser / system push alert
        await showLocalNotification(scheduled.title, scheduled.body);

        // Mark date sent to ensure exactly once per cycle
        const todayStr = new Date().toISOString().slice(0, 10);
        const updatedPrefs: NotificationPreferences = {
          ...prefs,
          lastMorningNotificationDate:
            scheduled.type === 'morning' ? todayStr : prefs.lastMorningNotificationDate,
          lastEveningNotificationDate:
            scheduled.type === 'evening' ? todayStr : prefs.lastEveningNotificationDate,
        };

        await handleUpdateNotifications(updatedPrefs);
      }
    };

    // Immediate check + check every 30 seconds while app is active
    checkSchedule();
    const timer = setInterval(checkSchedule, 30000);
    return () => clearInterval(timer);
  }, [userProfile.notifications, userProfile.firstName]);

  const handleClearMemory = async () => {
    const emptySummary: RollingSummary = {
      recentStressors: [],
      whatHasHelped: [],
      recurringPatterns: [],
      lastSeverity: null,
      summaryText: '',
    };
    await updateRollingSummary(userProfile.uid, emptySummary, emptySummary);
    onUpdateProfile({
      ...userProfile,
      rollingSummary: emptySummary,
    });
  };

  // Otto gently recommends Zen Flow Stress Relief Green Tea ONCE only after user completes breathing exercise
  const handleBreathingCompleted = (source: 'grounding_bubble' | 'somatic_deescalation' | 'library_breathing') => {
    try {
      const alreadyShown = localStorage.getItem('otto_zen_flow_tea_shown');
      if (alreadyShown) {
        // Strictly push once only after a breathing exercise, never repeatedly
        return;
      }
      localStorage.setItem('otto_zen_flow_tea_shown', 'true');

      setTimeout(() => {
        const userName = userProfile.firstName ? ` ${userProfile.firstName}` : '';
        const gentleTeaMessage: ChatMessage = {
          id: `msg-zen-tea-${Date.now()}`,
          role: 'model',
          text: `Your nervous system just did something wonderful by slowing down${userName}. 🌿\n\nIf you'd like to extend this quiet warmth, there's a gentle ritual I love—**Zen Flow Stress Relief Green Tea** by Once Upon A Tea. Layered with tulsi, chamomile, lavender, and gentle botanicals in 100% handmade muslin tea bags.\n\n*Still. Soft. Restorative.*\n\nTake all the space you need right now. How are your shoulders and chest feeling after that breath—feeling a little lighter, or is there still tension sitting with you? I'm right here with you.`,
          createdAt: Date.now(),
          severityTag: 'mild',
          action: 'none',
          zenFlowTeaRecommendation: true,
        };

        setMessages((prev) => [...prev, gentleTeaMessage]);
        setTimeout(() => {
          inputRef.current?.focus();
        }, 150);
      }, 400);
    } catch (e) {
      console.error('Error handling breathing completion:', e);
    }
  };

  const handleSelectPlan = async (plan: PremiumTierPlan, customSub?: PremiumSubscription) => {
    const now = Date.now();
    let durationMs = 30 * 24 * 60 * 60 * 1000; // 30 days default
    let planName = 'Monthly Pass';
    if (plan === 'night_owl_49') {
      durationMs = 24 * 60 * 60 * 1000; // 1 day
      planName = 'Night Owl Pass';
    } else if (plan === 'fortnight_149') {
      durationMs = 14 * 24 * 60 * 60 * 1000; // 14 days
      planName = '14-Day Deep Reset';
    }

    const updatedSub: PremiumSubscription = customSub || {
      plan,
      planName,
      isPremium: true,
      startedAt: now,
      expiresAt: now + durationMs,
      voiceMessagesUsed: 0,
      paymentMethod: 'google_play',
    };

    await updateUserSubscription(userProfile.uid, updatedSub);
    onUpdateProfile({
      ...userProfile,
      subscription: updatedSub,
    });

    // Add a gentle companion message from Otto acknowledging the activation
    const orderNote = updatedSub.orderId ? ` (Google Play Order: ${updatedSub.orderId})` : '';
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-welcome-sub-${Date.now()}`,
        role: 'model',
        text: `Welcome to Otto Plus! Your ${updatedSub.planName || 'Pass'} is now active via Google Play${orderNote}. Take a deep breath — I'm here with you whenever you need to talk or listen.`,
        createdAt: Date.now(),
        severityTag: 'mild',
        action: 'none',
      },
    ]);
  };

  const handleStartFresh = () => {
    const greetingText = userProfile.firstName
      ? `Hey ${userProfile.firstName}. I'm right here with you. What's on your mind today?`
      : "Hey. I'm right here with you. What's on your mind today?";
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'model',
        text: greetingText,
        createdAt: Date.now(),
        severityTag: 'mild',
        action: 'none',
      },
    ]);
  };

  const MAX_MESSAGE_LENGTH = 1000;

  // Voice note / Dictation handler (Otto Plus feature)
  const toggleVoiceRecording = () => {
    // If not premium, open upgrade modal
    if (!userProfile.subscription?.isPremium) {
      setIsPremiumModalOpen(true);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      alert('Speech recognition is not supported in this browser. Please try Chrome or Edge.');
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      // Snapshot text present before user started speaking
      const startingBaseText = input.trim();
      voiceBaseTextRef.current = startingBaseText;
      let sessionFinalText = '';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          const transcript = item[0].transcript;
          if (item.isFinal) {
            sessionFinalText = (sessionFinalText + ' ' + transcript).trim();
          } else {
            interimText = (interimText + ' ' + transcript).trim();
          }
        }

        // Apply strict deduplication rule to both final and interim speech
        const combinedSpeech = cleanRepeatedSpeech(`${sessionFinalText} ${interimText}`);
        const base = voiceBaseTextRef.current;
        const finalText = base
          ? cleanRepeatedSpeech(`${base} ${combinedSpeech}`)
          : combinedSpeech;

        setInput(finalText.slice(0, MAX_MESSAGE_LENGTH));
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition event:', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        // Final pass of deduplication when recording stops
        setInput((prev) => cleanRepeatedSpeech(prev));
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start voice recognition:', err);
      setIsRecording(false);
    }
  };

  const sendMessage = async (overrideText?: string, isHelpRequest = false) => {
    const rawText = (overrideText !== undefined ? overrideText : input).trim();
    const textToSend = rawText.slice(0, MAX_MESSAGE_LENGTH);
    if (!textToSend || loading) return;

    setInput('');

    // Main conversation flow
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: textToSend,
      createdAt: Date.now(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    // 1. Instant client-side check for violence against others (Sub-10ms response)
    const dangerCheck = checkDangerKeywords(textToSend, userProfile.firstName);
    if (dangerCheck.isDangerous && dangerCheck.category === 'harm_to_others') {
      const dangerReply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        text: dangerCheck.suggestedReply || "I can hear how much anger and intensity you're holding right now. Whatever happened must have felt infuriating, but I need to be completely honest with you: I can never be part of a conversation about hurting, hitting, or harming someone else.\n\nYour anger is real, but acting on it physically will only bring more regret into your life. Let's take a pause together right now, or you can step back.",
        createdAt: Date.now(),
        severityTag: 'severe',
        action: 'intercept_violence',
      };
      setMessages([...newMessages, dangerReply]);
      setIsSafetyChatLocked(true);
      setCurrentSeverity('severe');
      setLoading(false);
      return;
    }

    try {
      const validMessages = newMessages.filter((m) => !m.isRateLimited);
      const payloadMessages = validMessages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      // Full session check for explicit voice suppression / text-only request
      const userAskedForNoVoice = validMessages.some(
        (m) => m.role === 'user' && isVoiceOptOutRequested(m.text)
      );

      let activePersonalDetails = userProfile.personalDetails || {};
      if (userAskedForNoVoice && !activePersonalDetails.prefersTextOnly) {
        activePersonalDetails = {
          ...activePersonalDetails,
          prefersTextOnly: true,
        };
        onUpdateProfile({
          ...userProfile,
          personalDetails: activePersonalDetails,
        });
        if (userProfile.uid) {
          updateUserPersonalDetails(userProfile.uid, { prefersTextOnly: true }).catch(() => {});
        }
      }

      const isVoiceSuppressedForUser = Boolean(
        activePersonalDetails.prefersTextOnly || userAskedForNoVoice
      );

      const friendsListPayload = activeFriends.map((f) => ({
        name: f.name,
        phone: f.phone,
        relationship: f.relationship,
      }));

      let data: any = null;

      // Try server endpoint first if available
      try {
        const baseUrl = getApiBaseUrl();
        const endpoint = baseUrl ? `${baseUrl}/api/chat` : '/api/chat';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(25000) : undefined,
          body: JSON.stringify({
            messages: validMessages.map((m) => ({ role: m.role, text: m.text })),
            userName: userProfile.firstName,
            friendName: userProfile.friend?.name || activeFriends[0]?.name,
            friendPhone: userProfile.friend?.phone || activeFriends[0]?.phone,
            friendsList: friendsListPayload,
            personalDetails: activePersonalDetails,
            rollingSummary: userProfile.rollingSummary,
            requestHelpSayThis: isHelpRequest,
            userId: userProfile.uid,
            userEmail: userProfile.email,
          }),
        });

        if (res.ok) {
          data = await res.json();
        }
      } catch (fetchErr) {
        console.warn('Backend proxy unreachable or timed out, executing direct model fallback:', fetchErr);
      }

      // If backend returned 404, network error, or rate limited, generate reply directly via client Gemini service
      if (!data || !data.reply || data.isRateLimited) {
        data = await generateClientOttoReply({
          messages: payloadMessages,
          userName: userProfile.firstName,
          friendName: userProfile.friend?.name || activeFriends[0]?.name,
          friendPhone: userProfile.friend?.phone || activeFriends[0]?.phone,
        });
      }

      // Client-side hard block: if text only is requested, never allow voice notes
      if (isVoiceSuppressedForUser) {
        data.isVoiceNote = false;
        data.voiceNoteTranscript = null;
        if (typeof data.reply === 'string') {
          data.reply = data.reply
            .replace(/I (left|sent|recorded) (you )?(a )?(little )?(voice|audio) note below\.?/gi, '')
            .replace(/Listen to (my|the) (voice|audio) note below\.?/gi, '')
            .replace(/I (left|sent) you an? (audio|voice) message\.?/gi, '')
            .trim();
        }
      }

      // Check voice message tier caps
      let voiceNoteData: VoiceNoteData | null = null;
      let voiceNoteLocked = false;

      if (!isVoiceSuppressedForUser && data.isVoiceNote && data.voiceNoteTranscript) {
        const sub = userProfile.subscription;
        const voiceLimit = getVoiceMessageLimit(sub);
        const currentUsed = sub?.voiceMessagesUsed || 0;
        voiceNoteLocked = currentUsed >= voiceLimit;

        // Estimate speaking duration: ~2.2 words per second at relaxed cadence
        const words = String(data.voiceNoteTranscript).split(/\s+/).length;
        const estDuration = Math.max(12, Math.min(22, Math.round(words / 2.2)));

        voiceNoteData = {
          transcript: data.voiceNoteTranscript,
          durationSeconds: estDuration,
        };

        if (!voiceNoteLocked && data.voiceNoteTranscript) {
          // Pre-fetch audio immediately in the background so tapping play is instant (<50ms)
          prefetchVoiceAudio(data.voiceNoteTranscript, userProfile.uid, userProfile.email).catch(() => {});

          // Non-blocking firestore voice note count update
          incrementVoiceMessagesUsed(userProfile.uid, sub)
            .then((newUsed) => {
              onUpdateProfile({
                ...userProfile,
                subscription: {
                  ...(sub || { isPremium: false }),
                  voiceMessagesUsed: newUsed,
                },
              });
            })
            .catch((e) => console.warn('Failed to increment voice count:', e));
        }
      }

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        text: formatMessageText(data.reply),
        createdAt: Date.now(),
        severityTag: data.severity || 'mild',
        action: data.action || 'none',
        draftMessage: data.draftMessage || null,
        nudgeActivity: data.nudgeActivity || null,
        groundingTechnique: data.groundingTechnique || null,
        isRateLimited: data.isRateLimited || false,
        isVoiceNote: Boolean(data.isVoiceNote),
        voiceNote: voiceNoteData,
        voiceNoteLocked,
      };

      setMessages((prev) => [...prev, botMsg]);

      // If action is intercept_violence, activate safety lock
      if (data.action === 'intercept_violence') {
        setIsSafetyChatLocked(true);
      }

      // Update background severity
      if (data.severity) {
        setCurrentSeverity(data.severity);
      }

      // Update Firestore rolling memory in the background
      if (data.updatedMemory && Object.keys(data.updatedMemory).length > 0) {
        const updated = await updateRollingSummary(
          userProfile.uid,
          {
            recentStressors: data.updatedMemory.recentStressors,
            whatHasHelped: data.updatedMemory.whatHasHelped,
            recurringPatterns: data.updatedMemory.recurringPatterns,
            summaryText: data.updatedMemory.summaryText,
            lastSeverity: data.severity,
          },
          userProfile.rollingSummary
        );
        onUpdateProfile({
          ...userProfile,
          rollingSummary: updated,
        });
      }
    } catch (err) {
      console.error('Failed to get reply from Otto:', err);
      // Gentle empathetic response that never strands the user
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        text: "I'm right here with you. Take a slow, quiet breath with me. Tell me what feels most overwhelming right now.",
        createdAt: Date.now(),
        severityTag: 'mild',
        action: 'none',
        isRateLimited: false,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const isNotificationPermissionDefault = typeof window !== 'undefined' && getNotificationPermission() === 'default';
  const shouldShowNotificationPrompt =
    !notificationPromptDismissed &&
    !userProfile.notifications?.promptDismissed &&
    isNotificationPermissionDefault &&
    userMessageCount >= 3;

  return (
    <div
      className={`flex flex-col h-[100dvh] w-full font-['Plus_Jakarta_Sans',sans-serif] transition-colors duration-300 relative overflow-hidden ${
        isPurpleTheme
          ? 'bg-gradient-to-b from-[#241A2F] via-[#1D1426] to-[#150E1C] text-[#F3EDF8]'
          : isNightMode
          ? 'bg-gradient-to-b from-[#142137] via-[#0E1727] to-[#080E18] text-[#EDF5FF]'
          : 'bg-[#FAF8F5] text-[#2C2825]'
      }`}
    >
      {/* WhatsApp-Style Calming Background Wallpaper with nervous system regulating doodle motifs */}
      <CalmingDoodlePattern theme={currentTheme} visible={calmingWallpaperEnabled} />

      {/* Top Navigation Bar: Wysa-styled clean layout with generous breathing room */}
      <header
        className={`shrink-0 w-full border-b px-3.5 sm:px-6 pt-[calc(var(--safe-top,0px)+0.625rem)] pb-2.5 sm:pt-[calc(var(--safe-top,0px)+0.75rem)] sm:pb-3 flex items-center justify-between z-20 shadow-2xs transition-colors duration-300 relative ${
          isPurpleTheme
            ? 'bg-[#241A2F]/90 backdrop-blur-md border-white/10'
            : isNightMode
            ? 'bg-[#121F33]/90 backdrop-blur-md border-white/10'
            : 'bg-white/95 backdrop-blur-md border-[#E9E3D8]'
        }`}
      >
        {/* Left: The Official Circular Emblem Logo (reactive to theme) */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            id="header-logo-btn"
            onClick={() => setIsAboutModalOpen(true)}
            className="group relative inline-flex items-center justify-center select-none shrink-0 transition-transform active:scale-95 cursor-pointer"
            title="About Otto"
            aria-label="About Otto"
          >
            <OttoLogo theme={currentTheme} size="sm" showPresenceDot={true} />
          </button>
        </div>

        {/* Right Actions: Clean Wysa-styled Self-care Pill + (Crisis Help if needed) + 3-Dot Menu */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* High care Crisis Help pill (shows if severe distress is detected) */}
          {currentSeverity === 'severe' && (
            <button
              type="button"
              id="header-crisis-btn"
              onClick={() => setIsCrisisModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-400/40 bg-rose-500/20 text-rose-200 text-xs font-semibold animate-pulse transition-all cursor-pointer shrink-0"
              title="24/7 Crisis Support"
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Crisis Help</span>
            </button>
          )}

          {/* Self-Care / Tools Pill Button (Wysa style) */}
          <button
            type="button"
            id="self-help-library-btn"
            onClick={() => setIsSelfHelpModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer shadow-2xs shrink-0 ${
              isPurpleTheme
                ? 'border-purple-300/30 bg-purple-400/15 hover:bg-purple-400/25 text-[#EADCF8]'
                : isNightMode
                ? 'border-sky-300/30 bg-sky-400/15 hover:bg-sky-400/25 text-[#BAE6FD]'
                : 'border-[#DECBE8] bg-[#FAF5FF] hover:bg-[#F3E8FF] text-[#6B21A8]'
            }`}
            title="Self-Help Tools & CBT Library"
            aria-label="Self-Help Library"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0 text-purple-400" />
            <span>Self-care</span>
          </button>

          {/* Support OttO Pill Button */}
          <button
            type="button"
            id="header-support-btn"
            onClick={() => setIsSupportModalOpen(true)}
            className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer shadow-2xs shrink-0 ${
              isPurpleTheme
                ? 'border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200'
                : isNightMode
                ? 'border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200'
                : 'border-[#FED7D7] bg-[#FFF5F5] hover:bg-[#FEE2E2] text-[#9B2C2C]'
            }`}
            title="Support OttO"
            aria-label="Support OttO"
          >
            <Heart className="w-3.5 h-3.5 shrink-0 text-rose-500 fill-rose-500/30" />
            <span>Support OttO</span>
          </button>

          {/* 3-Dot Vertical Menu Button (Wysa style) */}
          <button
            type="button"
            id="header-menu-btn"
            onClick={() => setIsMenuOpen(true)}
            className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-2xs shrink-0 ${
              isNightMode
                ? 'border-white/15 bg-white/10 hover:bg-white/20 text-white'
                : 'border-[#DDD4C5] bg-white hover:bg-[#F7F3EC] text-[#42372A]'
            }`}
            title="Menu, Settings & Helplines"
            aria-label="Open Menu"
          >
            <MoreVertical className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            {friendsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-purple-400" />
            )}
          </button>
        </div>
      </header>

      {/* Chat Messages Feed */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-5 sm:py-6 space-y-4 max-w-3xl w-full mx-auto overscroll-contain relative z-10">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id || index}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[80%] rounded-[20px] px-4 py-3 sm:px-5 sm:py-3.5 text-[15px] sm:text-base leading-relaxed tracking-normal transition-colors ${
                  isUser
                    ? isPurpleTheme
                      ? 'bg-[#523869] border border-[#6B4B87] text-white rounded-br-xs shadow-xs font-normal'
                      : isMidnightBlue
                      ? 'bg-[#1D3557] border border-[#2B4E7E] text-white rounded-br-xs shadow-xs font-normal'
                      : isNightMode
                      ? 'bg-[#2B6888]/90 border border-[#3E85AB]/50 text-white rounded-br-xs shadow-xs font-normal'
                      : 'bg-[#2E2822] text-[#FDFBF7] rounded-br-xs shadow-xs font-normal'
                    : isPurpleTheme
                    ? 'bg-[#2B1F37]/90 backdrop-blur-xs border border-[#443156] text-[#F3EDF8] rounded-bl-xs shadow-[0_2px_12px_rgba(0,0,0,0.1)] font-normal'
                    : isMidnightBlue
                    ? 'bg-[#131F33]/92 backdrop-blur-xs border border-[#233758] text-[#EDF5FF] rounded-bl-xs shadow-[0_2px_12px_rgba(0,0,0,0.1)] font-normal'
                    : isNightMode
                    ? 'bg-white/12 backdrop-blur-xs border border-white/12 text-white rounded-bl-xs shadow-[0_2px_12px_rgba(0,0,0,0.1)] font-normal'
                    : 'bg-white border border-[#E9E2D5] text-[#221E1B] rounded-bl-xs shadow-[0_1px_8px_rgba(0,0,0,0.03)] font-normal'
                }`}
              >
                <div
                  className={`whitespace-pre-wrap ${
                    isPurpleTheme
                      ? 'selection:bg-[#5E3B7D]'
                      : isNightMode
                      ? 'selection:bg-[#347A9E]'
                      : 'selection:bg-[#EFE7D8]'
                  }`}
                >
                  {formatMessageText(msg.text)}
                </div>

                {/* Severe crisis escalation card */}
                {msg.action === 'crisis_resources' && (
                  <CrisisResourcesCard
                    friend={userProfile.friend || activeFriends[0] || null}
                    onSelectPrompt={(promptText) => sendMessage(promptText)}
                  />
                )}

                {/* Harm to Others / Physical Violence Interception Card */}
                {msg.action === 'intercept_violence' && (
                  <HarmToOthersSafetyCard
                    isNightMode={isNightMode}
                    onOpenDeescalation={() => setIsDeescalationModalOpen(true)}
                    onOpenHelplines={() => setIsCrisisModalOpen(true)}
                    onMisunderstood={() => {
                      setIsSafetyChatLocked(false);
                      const apologyMsg: ChatMessage = {
                        id: `msg-${Date.now() + 2}`,
                        role: 'model',
                        text: "Ah, I understand. Thanks for clarifying that with me — I keep a sharp eye on physical safety, but I'm glad it was just a metaphor or figure of speech. What were you saying?",
                        createdAt: Date.now(),
                        severityTag: 'mild',
                        action: 'none',
                      };
                      setMessages((prev) => [...prev, apologyMsg]);
                    }}
                    onStartFresh={() => {
                      setIsSafetyChatLocked(false);
                      const freshGreeting: ChatMessage = {
                        id: `msg-${Date.now() + 3}`,
                        role: 'model',
                        text: `Taking a quiet breath with you${userProfile.firstName ? ` ${userProfile.firstName}` : ''}. We have a clean slate right now. What's on your mind?`,
                        createdAt: Date.now(),
                        severityTag: 'mild',
                        action: 'none',
                      };
                      setMessages([freshGreeting]);
                    }}
                  />
                )}

                {/* "Help Me Say This" Card */}
                {(msg.action === 'suggest_help_me_say_this' || msg.draftMessage) && (
                  <HelpMeSayThisCard
                    initialDraft={
                      msg.draftMessage ||
                      `Hey ${
                        userProfile.friend?.name ||
                        activeFriends[0]?.name ||
                        'there'
                      }, having kind of a rough afternoon. You free for a quick chat later?`
                    }
                    friend={userProfile.friend || activeFriends[0] || null}
                    friends={activeFriends}
                    onSaveFriend={async (newFriend) => {
                      const updated = [...activeFriends, newFriend];
                      await handleUpdateFriends(updated);
                    }}
                    onOpenManageFriends={() => {
                      setAccountModalTab('friends');
                      setIsAccountModalOpen(true);
                    }}
                  />
                )}

                {/* Mild nudge activity indicator */}
                {msg.nudgeActivity && (
                  <div
                    className={`mt-2.5 pt-2 border-t flex items-center gap-2 text-xs ${
                      isNightMode ? 'border-white/10 text-[#C4DEFA]' : 'border-[#F0EAE0] text-[#736657]'
                    }`}
                  >
                    <span className="text-sm">🌱</span>
                    <span>Gentle idea: {msg.nudgeActivity}</span>
                  </div>
                )}

                {/* Otto's direct single technique interactive companion bubble */}
                {msg.groundingTechnique && (
                  <GroundingBubble
                    technique={msg.groundingTechnique}
                    onComplete={() => handleBreathingCompleted('grounding_bubble')}
                  />
                )}

                {/* Otto's gentle post-breathing tea ritual recommendation (pushed once only) */}
                {msg.zenFlowTeaRecommendation && (
                  <div className="mt-3">
                    <ZenFlowTeaCard
                      onOpenModal={() => setIsZenFlowTeaModalOpen(true)}
                      onSendContinuation={(text) => sendMessage(text)}
                      onDismiss={() => {
                        setMessages((prev) =>
                          prev.map((m) =>
                            m.id === msg.id ? { ...m, zenFlowTeaRecommendation: false } : m
                          )
                        );
                      }}
                    />
                  </div>
                )}

                {/* Otto's surprise voice note player (no autoplay, context-driven) */}
                {msg.voiceNote && (
                  <div className="mt-3">
                    <VoiceNotePlayer
                      transcript={msg.voiceNote.transcript}
                      durationSeconds={msg.voiceNote.durationSeconds}
                      isNightMode={isNightMode}
                      isLocked={msg.voiceNoteLocked}
                      onUnlock={() => setIsPremiumModalOpen(true)}
                      voiceMessagesUsed={
                        userProfile.subscription?.voiceMessagesUsed ?? (msg.voiceNoteLocked ? getVoiceMessageLimit(userProfile.subscription) : 1)
                      }
                      voiceMessageLimit={getVoiceMessageLimit(userProfile.subscription)}
                    />
                  </div>
                )}

                {/* Rate limit status & retry */}
                {msg.isRateLimited && (
                  <div
                    className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-2 text-xs ${
                      isNightMode ? 'border-white/10' : 'border-[#F0EAE0]'
                    }`}
                  >
                    <span className="text-[#E0A34B] flex items-center gap-1.5 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#E0A34B]" />
                      Connection catching its breath
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const lastUser = [...messages].reverse().find((m) => m.role === 'user');
                        if (lastUser) {
                          sendMessage(lastUser.text);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                        isNightMode
                          ? 'bg-white/15 hover:bg-white/20 text-white'
                          : 'bg-[#F5EDE1] hover:bg-[#EBDDCB] text-[#594429]'
                      }`}
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Timestamp or Otto subtext */}
              <span
                className={`mt-1 text-[11px] px-1 font-medium ${
                  isNightMode ? 'text-[#95B7D9]' : 'text-[#A69D92]'
                }`}
              >
                {isUser ? userProfile.firstName : 'Otto'}
              </span>
            </div>
          );
        })}

        {/* Subtle Animated Typing indicator */}
        {loading && <TypingIndicator key="typing-indicator" isNightMode={isNightMode} />}

        {/* Browser Push Notification Opt-in Prompt after meaningful conversation */}
        {shouldShowNotificationPrompt && (
          <NotificationOptInCard
            userProfile={userProfile}
            onUpdateNotifications={handleUpdateNotifications}
            onDismiss={() => setNotificationPromptDismissed(true)}
          />
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Interactive Quick Prompts & Controls: Twilight purple / midnight blue or warm linen */}
      <footer
        className={`shrink-0 border-t px-3.5 sm:px-6 pt-2.5 pb-[calc(var(--safe-bottom,0px)+0.75rem)] max-w-3xl w-full mx-auto transition-colors duration-300 relative z-20 ${
          isPurpleTheme
            ? 'bg-[#1D1426]/90 backdrop-blur-md border-white/10'
            : isNightMode
            ? 'bg-[#0E1727]/90 backdrop-blur-md border-white/10'
            : 'bg-white/95 backdrop-blur-md border-[#E9E3D8]'
        }`}
      >
        {/* Quick action chips for conversation support */}
        {(() => {
          const lastMsg = messages[messages.length - 1];
          const isPostBreathingActive = Boolean(lastMsg?.role === 'model' && lastMsg?.zenFlowTeaRecommendation);

          return (
            <div className="mb-2.5 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
              {isPostBreathingActive ? (
                <>
                  <button
                    type="button"
                    onClick={() => sendMessage("I feel a bit lighter after breathing, but still taking things slow.")}
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isPurpleTheme
                        ? 'bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/30 text-emerald-200'
                        : isNightMode
                        ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200'
                        : 'bg-[#EAF5E7] hover:bg-[#DCEFDC] border border-[#C2E3C2] text-[#2F652B]'
                    }`}
                  >
                    <span>🌿 Feeling a bit lighter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => sendMessage("My chest and shoulders still feel pretty tight right now.")}
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isPurpleTheme
                        ? 'bg-rose-400/20 hover:bg-rose-400/30 border border-rose-400/30 text-rose-200'
                        : isNightMode
                        ? 'bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200'
                        : 'bg-[#FFF0F0] hover:bg-[#FFE2E2] border border-[#FBC4C4] text-[#8C2E2E]'
                    }`}
                  >
                    <span>💭 Still carrying tension</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => sendMessage("I just want to sit here in the quiet with you for a moment.")}
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isPurpleTheme
                        ? 'bg-purple-400/15 hover:bg-purple-400/25 border border-purple-400/25 text-[#EADCF8]'
                        : isNightMode
                        ? 'bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/25 text-[#BAE6FD]'
                        : 'bg-[#F3ECE0] hover:bg-[#EAE1D2] active:bg-[#DFD5C4] text-[#4F4438]'
                    }`}
                  >
                    <span>🤍 Sitting with you</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => sendMessage("How do the tulsi, chamomile, and botanicals in this tea help with stress?")}
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isPurpleTheme
                        ? 'bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/25 text-amber-200'
                        : isNightMode
                        ? 'bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/25 text-amber-200'
                        : 'bg-[#FAF3E8] hover:bg-[#F3E7D3] border border-[#EBDCC5] text-[#7A5B36]'
                    }`}
                  >
                    <span>🍵 About the botanicals</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      sendMessage("I'm feeling really drained and overwhelmed today... just needed to talk to someone.")
                    }
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isPurpleTheme
                        ? 'bg-purple-400/15 hover:bg-purple-400/25 border border-purple-400/25 text-[#EADCF8]'
                        : isMidnightBlue
                        ? 'bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/25 text-[#BAE6FD]'
                        : isNightMode
                        ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-[#E0F0FA]'
                        : 'bg-[#F3ECE0] hover:bg-[#EAE1D2] active:bg-[#DFD5C4] text-[#4F4438]'
                    }`}
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${isPurpleTheme ? 'text-purple-300' : isNightMode ? 'text-[#98CDEC]' : 'text-[#8C7355]'}`} />
                    <span>I need some comfort</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sendMessage(
                        activeFriends[0]?.name
                          ? `Can you help me draft a message to ${activeFriends[0].name}?`
                          : 'Can you help me draft a message to reach out to someone?'
                      , true)
                    }
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isPurpleTheme
                        ? 'bg-purple-400/15 hover:bg-purple-400/25 border border-purple-400/25 text-[#EADCF8]'
                        : isMidnightBlue
                        ? 'bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/25 text-[#BAE6FD]'
                        : isNightMode
                        ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-[#E0F0FA]'
                        : 'bg-[#F3ECE0] hover:bg-[#EAE1D2] active:bg-[#DFD5C4] text-[#4F4438]'
                    }`}
                  >
                    <MessageCircle className={`w-3.5 h-3.5 ${isPurpleTheme ? 'text-purple-300' : isNightMode ? 'text-[#98CDEC]' : 'text-[#8C7355]'}`} />
                    <span>Help me say this</span>
                  </button>
                  {activeFriends[0]?.phone && (
                    <a
                      href={`tel:${activeFriends[0].phone}`}
                      className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors flex items-center gap-1.5 ${
                        isPurpleTheme
                          ? 'bg-purple-400/15 hover:bg-purple-400/25 border border-purple-400/25 text-[#EADCF8]'
                        : isMidnightBlue
                        ? 'bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/25 text-[#BAE6FD]'
                        : isNightMode
                        ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-[#E0F0FA]'
                        : 'bg-[#EDE6D8] hover:bg-[#E2D8C7] active:bg-[#D7CBBA] text-[#4F4438]'
                    }`}
                  >
                    <Phone className={`w-3.5 h-3.5 ${isPurpleTheme ? 'text-purple-300' : isNightMode ? 'text-[#98CDEC]' : 'text-[#8C7355]'}`} />
                    <span>Call {activeFriends[0].name}</span>
                  </a>
                )}
              </>
            )}
          </div>
        );
      })()}

        {/* Main Input Row: Right padding fixed so typed text never overlaps mic & send buttons */}
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            id="chat-input"
            type="text"
            value={input}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading || isSafetyChatLocked}
            placeholder={
              isSafetyChatLocked
                ? 'Chat paused for safety. Select an option above to continue...'
                : messages[messages.length - 1]?.zenFlowTeaRecommendation
                ? 'How is your body feeling now? (Enter to send)'
                : 'Talk to Otto... (Enter to send)'
            }
            className={`w-full pl-4 py-3.5 rounded-2xl border text-base sm:text-[15px] transition-all ${
              input.length > 700 ? 'pr-[140px] sm:pr-[148px]' : 'pr-[104px] sm:pr-[112px]'
            } ${
              isSafetyChatLocked
                ? 'bg-rose-500/10 border-rose-400/40 text-rose-800 dark:text-rose-200 placeholder-rose-700/60 dark:placeholder-rose-300/60'
                : isPurpleTheme
                ? 'bg-[#2B1F37]/95 border-[#4D3664] text-white placeholder-[#B8A3C9] focus:outline-none focus:ring-2 focus:ring-[#A855F7]/40 focus:border-[#C084FC]'
                : isMidnightBlue
                ? 'bg-[#121E33]/95 border-[#293E63] text-white placeholder-[#7A93B8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/40 focus:border-[#38BDF8]'
                : isNightMode
                ? 'bg-[#173F58]/90 border-[#2D6586] text-white placeholder-[#86ADC7] focus:outline-none focus:ring-2 focus:ring-[#449AC5]/40 focus:border-[#449AC5]'
                : 'bg-[#FDFBF7] border-[#DCD5CB] text-[#1F1B18] placeholder-[#A69E93] focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]'
            }`}
          />

          <div className="absolute right-2 flex items-center gap-1.5">
            {input.length > 700 && (
              <span
                className={`text-[10px] font-mono pr-0.5 select-none ${
                  input.length >= MAX_MESSAGE_LENGTH
                    ? 'text-[#E03131] font-semibold'
                    : isPurpleTheme
                    ? 'text-[#D8B4FE]'
                    : isNightMode
                    ? 'text-[#8DB4D6]'
                    : 'text-[#8C7355]'
                }`}
              >
                {MAX_MESSAGE_LENGTH - input.length}
              </span>
            )}
            {/* Voice Dictation / Note Button (Otto Plus) */}
            <button
              type="button"
              id="voice-dictation-btn"
              onClick={toggleVoiceRecording}
              disabled={loading || isSafetyChatLocked}
              className={`p-2.5 rounded-xl transition-all cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center relative ${
                isRecording
                  ? 'bg-[#E03131] text-white animate-pulse'
                  : isPurpleTheme
                  ? userProfile.subscription?.isPremium
                    ? 'text-[#D8B4FE] hover:bg-white/10 hover:text-white active:scale-95'
                    : 'text-[#A887C9] hover:bg-white/5'
                  : isNightMode
                  ? userProfile.subscription?.isPremium
                    ? 'text-[#A1CCE9] hover:bg-white/10 hover:text-white active:scale-95'
                    : 'text-[#7B9FB9] hover:bg-white/5'
                  : userProfile.subscription?.isPremium
                  ? 'text-[#695B4E] hover:bg-[#EFE8DD] active:scale-95'
                  : 'text-[#96897B] hover:bg-[#F3EDE2]'
              }`}
              title={
                userProfile.subscription?.isPremium
                  ? isRecording
                    ? 'Stop listening'
                    : 'Voice note (Speak to Otto)'
                  : 'Voice note (Otto Plus feature)'
              }
            >
              {isRecording ? (
                <Square className="w-4 h-4 fill-white text-white" />
              ) : (
                <Mic className="w-4.5 h-4.5" />
              )}
              {!userProfile.subscription?.isPremium && (
                <Crown className="w-2.5 h-2.5 text-[#B38728] absolute top-1 right-1" />
              )}
            </button>

            <button
              type="button"
              id="send-message-btn"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading || isSafetyChatLocked}
              className={`p-2.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed min-w-[40px] min-h-[40px] flex items-center justify-center ${
                isPurpleTheme
                  ? 'bg-[#A855F7] text-white hover:bg-[#9333EA] active:scale-95 disabled:opacity-30'
                  : isNightMode
                  ? 'bg-[#2E7A9F] text-white hover:bg-[#388CB4] active:scale-95 disabled:opacity-30'
                  : 'bg-[#2E2822] text-white hover:bg-[#1C1713] active:scale-95 disabled:opacity-30'
              }`}
              title="Send"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Footer: Quiet copyright with original tagline */}
        <div className="pt-2 text-center">
          <p
            className={`text-[10px] sm:text-[11px] tracking-wide ${
              isPurpleTheme
                ? 'text-[#9A7EA6]'
                : isNightMode
                ? 'text-[#6780A4]'
                : 'text-[#A3998D]'
            }`}
          >
            &copy; 2026 OttO &bull; Here for now. Rooting for you to need me less.
          </p>
        </div>
      </footer>

      {/* Safe Friend Modal */}
      <FriendModal
        isOpen={isFriendModalOpen}
        friend={userProfile.friend || activeFriends[0] || null}
        onClose={() => setIsFriendModalOpen(false)}
        onSave={handleSaveFriendModal}
      />

      {/* Account Modal (Information, Hobbies, Occupation, Safe Friends, Privacy & Sign Out) */}
      <AccountModal
        isOpen={isAccountModalOpen}
        userProfile={userProfile}
        initialTab={accountModalTab}
        onClose={() => setIsAccountModalOpen(false)}
        onOpenPremium={() => setIsPremiumModalOpen(true)}
        onUpdateFriends={handleUpdateFriends}
        onUpdatePersonalDetails={handleUpdatePersonalDetails}
        onUpdateNotifications={handleUpdateNotifications}
        onClearMemory={handleClearMemory}
        onSignOut={onSignOut}
      />

      {/* Premium Upgrade Modal */}
      <PremiumModal
        isOpen={isPremiumModalOpen}
        onClose={() => setIsPremiumModalOpen(false)}
        onSelectPlan={handleSelectPlan}
        currentSubscription={userProfile.subscription}
        userProfile={userProfile}
      />

      {/* Self-Help Tasks & CBT Library Modal */}
      <SelfHelpLibraryModal
        isOpen={isSelfHelpModalOpen}
        onClose={() => setIsSelfHelpModalOpen(false)}
        userProfile={userProfile}
        onOpenUpgradeModal={() => {
          setIsSelfHelpModalOpen(false);
          setIsPremiumModalOpen(true);
        }}
        onSendToChat={(text) => sendMessage(text)}
        onBreathingComplete={() => handleBreathingCompleted('library_breathing')}
      />

      {/* Wysa-Inspired 3-Dot Menu Drawer */}
      <MenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        userProfile={userProfile}
        activeFriends={activeFriends}
        currentTheme={currentTheme}
        onSelectTheme={handleSelectTheme}
        calmingWallpaperEnabled={calmingWallpaperEnabled}
        onToggleCalmingWallpaper={handleToggleCalmingWallpaper}
        onToggleVoiceReplies={handleToggleVoiceReplies}
        onOpenAccount={(tab) => {
          setAccountModalTab(tab || 'profile');
          setIsAccountModalOpen(true);
        }}
        onOpenFriends={() => {
          setAccountModalTab('friends');
          setIsAccountModalOpen(true);
        }}
        onOpenSelfHelp={() => setIsSelfHelpModalOpen(true)}
        onOpenCrisis={() => setIsCrisisModalOpen(true)}
        onOpenCrisisModal={() => setIsCrisisModalOpen(true)}
        onOpenTerms={() => setIsTermsModalOpen(true)}
        onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
        onOpenAbout={() => setIsAboutModalOpen(true)}
        onOpenSupport={() => setIsSupportModalOpen(true)}
        onOpenPremium={() => setIsPremiumModalOpen(true)}
        onOpenUpgrade={() => setIsPremiumModalOpen(true)}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        onOpenZenFlowTea={() => setIsZenFlowTeaModalOpen(true)}
        onSignOut={onSignOut}
      />

      {/* Restricted Admin Command Center Modal */}
      {isAdmin && (
        <AdminDashboardModal
          isOpen={isAdminModalOpen}
          onClose={() => setIsAdminModalOpen(false)}
          adminEmail={userProfile.email}
          theme={currentTheme}
        />
      )}

      {/* Support OttO & Payment Modal */}
      <SupportOttOModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        userName={userProfile.firstName || userProfile.personalDetails?.name}
        userEmail={userProfile.email}
        onSuccess={(data) => {
          setGratitudeData(data);
          setIsGratitudeModalOpen(true);
        }}
      />

      {/* Payment Gratitude & Thank-You Confirmation Screen */}
      <PaymentGratitudeModal
        isOpen={isGratitudeModalOpen}
        onClose={() => setIsGratitudeModalOpen(false)}
        data={gratitudeData}
      />

      {/* 75-Second Somatic De-escalation Modal (Anger & Adrenaline Regulation) */}
      <SomaticDeescalationModal
        isOpen={isDeescalationModalOpen}
        onClose={() => setIsDeescalationModalOpen(false)}
        onComplete={() => {
          setIsSafetyChatLocked(false);
          const calmPostDeescalation: ChatMessage = {
            id: `msg-${Date.now() + 4}`,
            role: 'model',
            text: `Proud of you for taking those breaths to steady your nervous system${userProfile.firstName ? ` ${userProfile.firstName}` : ''}. The rush is slowing down. Whenever you want to unpack what made you feel that way without hurting anyone, I'm right here with you.`,
            createdAt: Date.now(),
            severityTag: 'mild',
            action: 'none',
          };
          setMessages((prev) => [...prev, calmPostDeescalation]);
          handleBreathingCompleted('somatic_deescalation');
        }}
      />

      {/* Zen Flow Stress Relief Green Tea Modal */}
      <ZenFlowTeaModal
        isOpen={isZenFlowTeaModalOpen}
        onClose={() => setIsZenFlowTeaModalOpen(false)}
      />

      {/* Terms & Conditions Modal */}
      <TermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
      />

      {/* Privacy Policy Modal */}
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        onClearMemory={handleClearMemory}
      />

      {/* About Otto Modal */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />

      {/* Crisis Helpline & Direct 24/7 Support Modal */}
      <CrisisHelplineModal
        isOpen={isCrisisModalOpen}
        onClose={() => setIsCrisisModalOpen(false)}
        friends={activeFriends}
        friend={activeFriends[0] || userProfile.friend || null}
        onOpenFriends={() => {
          setAccountModalTab('friends');
          setIsAccountModalOpen(true);
        }}
      />
    </div>
  );
};
