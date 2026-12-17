export interface FriendContact {
  id?: string;
  name: string;
  phone: string;
  relationship?: string;
  isDefault?: boolean;
}

export interface UserPersonalDetails {
  name?: string; // Preferred name / What Otto calls you
  occupation?: string; // e.g., "Student", "Software Engineer", "Teacher"
  occupationType?: 'student' | 'working' | 'job_hunting' | 'taking_break' | 'other' | '';
  hobbies?: string; // e.g., "Reading, cycling, watercolor, video games"
  rechargeActivities?: string; // e.g., "Long walks, quiet baths, making tea"
  groundingNotes?: string; // custom grounding notes
  aboutMe?: string; // e.g., "Any background or notes you want Otto to know"
  preferredTone?: 'gentle_listener' | 'warm_caring' | 'direct_grounding';
  prefersTextOnly?: boolean; // When true, Otto strictly avoids sending voice notes
}

export interface RollingSummary {
  recentStressors: string[];
  whatHasHelped: string[];
  recurringPatterns: string[];
  lastSeverity: 'mild' | 'sustained' | 'severe' | null;
  summaryText: string;
  updatedAt?: any;
}

export type PremiumTierPlan = 'night_owl_49' | 'fortnight_149' | 'monthly_249';

export const VOICE_NOTE_CAPS: Record<string, number> = {
  free: 1, // 1 audio message in free plan (trial hook)
  night_owl_49: 3, // 3 audio messages in Night owl 24h pass
  fortnight_149: 10, // 10 audio messages in 149 Rs plan
  monthly_249: 20, // 20 audio messages in monthly plan
};

export function getVoiceMessageLimit(subscription?: PremiumSubscription): number {
  if (!subscription?.isPremium) return VOICE_NOTE_CAPS.free;
  if (subscription.plan === 'night_owl_49') return VOICE_NOTE_CAPS.night_owl_49;
  if (subscription.plan === 'fortnight_149') return VOICE_NOTE_CAPS.fortnight_149;
  if (subscription.plan === 'monthly_249') return VOICE_NOTE_CAPS.monthly_249;
  return VOICE_NOTE_CAPS.free;
}

export interface PremiumSubscription {
  isPremium: boolean;
  plan?: PremiumTierPlan | null;
  planName?: string;
  status?: 'active' | 'expired' | 'trial';
  expiresAt?: number | null; // epoch timestamp
  startedAt?: number | null;
  voiceMessagesLimit?: number;
  voiceMessagesUsed?: number; // count of voice messages used in current plan period
  paymentMethod?: 'google_play' | 'upi' | 'card';
  orderId?: string; // e.g. "GPA.3392-8192-4912-10842"
  purchaseToken?: string;
  productId?: string;
}

export interface NotificationPreferences {
  morningEnabled: boolean;
  morningTime: string; // e.g. "08:00"
  eveningEnabled: boolean;
  eveningTime: string; // e.g. "21:30"
  lastMorningNotificationDate?: string; // YYYY-MM-DD
  lastEveningNotificationDate?: string; // YYYY-MM-DD
  permissionStatus?: 'default' | 'granted' | 'denied';
  promptDismissed?: boolean;
}

export interface UserProfile {
  uid: string;
  firstName: string;
  email: string;
  phoneNumber?: string;
  platform?: 'android' | 'web' | 'pwa';
  friend: FriendContact | null;
  friends?: FriendContact[];
  personalDetails?: UserPersonalDetails;
  rollingSummary: RollingSummary;
  onboardingFriendAsked: boolean;
  subscription?: PremiumSubscription;
  notifications?: NotificationPreferences;
  lastActiveAt?: any;
  createdAt?: any;
  updatedAt?: any;
}

export type AmbientSoundscapeId = 'rain' | 'fire' | 'night' | 'waves';

export interface VoiceNoteData {
  audioUrl?: string;
  transcript: string;
  durationSeconds?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: number;
  severityTag?: 'mild' | 'sustained' | 'severe';
  action?: 'none' | 'nudge_activity' | 'suggest_help_me_say_this' | 'crisis_resources' | 'intercept_violence';
  draftMessage?: string | null;
  nudgeActivity?: string | null;
  groundingTechnique?: 'physiological_sigh' | 'box_breathing' | '4_7_8' | '54321_grounding' | null;
  isRateLimited?: boolean;
  isVoiceNote?: boolean;
  voiceNote?: VoiceNoteData | null;
  voiceNoteLocked?: boolean;
  zenFlowTeaRecommendation?: boolean;
}

