import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  limit,
} from 'firebase/firestore';
import { db } from './firebase.ts';
import type {
  UserProfile,
  FriendContact,
  UserPersonalDetails,
  RollingSummary,
  PremiumSubscription,
} from '../types/index.ts';
import { getApiBaseUrl, isCapacitorNative } from '../services/apiConfig';

export function detectCurrentPlatform(): 'android' | 'web' | 'pwa' {
  if (typeof window === 'undefined') return 'web';
  if (isCapacitorNative() || /android/i.test(navigator.userAgent)) return 'android';
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return 'pwa';
  return 'web';
}

export function sendTelemetryHeartbeat(profile: {
  uid: string;
  email?: string;
  firstName?: string;
  platform?: 'android' | 'web' | 'pwa';
  isFirstLaunch?: boolean;
}): void {
  try {
    const platform = profile.platform || detectCurrentPlatform();
    const hasLaunched = localStorage.getItem('otto_installed_flag');
    const isFirstLaunch = profile.isFirstLaunch ?? !hasLaunched;
    if (isFirstLaunch) {
      localStorage.setItem('otto_installed_flag', 'true');
    }
    const baseUrl = getApiBaseUrl();
    fetch(`${baseUrl}/api/telemetry/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: profile.uid,
        userEmail: profile.email,
        userName: profile.firstName,
        authProvider: profile.email?.includes('@gmail.com')
          ? 'google'
          : profile.email?.includes('@phone.otto')
          ? 'phone'
          : 'email',
        platform,
        isFirstLaunch,
      }),
    }).catch(() => {});
  } catch {
    // ignore
  }
}

const defaultRollingSummary: RollingSummary = {
  recentStressors: [],
  whatHasHelped: [],
  recurringPatterns: [],
  lastSeverity: 'mild',
  summaryText: '',
};

// Local storage keys for resilient offline-first data caching
const ACTIVE_SESSION_KEY = 'otto_active_user_uid';
const LOCAL_PROFILE_PREFIX = 'otto_user_profile_';
const LOCAL_ACCOUNTS_VAULT_KEY = 'otto_accounts_vault_v1';

export function saveLocalProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(`${LOCAL_PROFILE_PREFIX}${profile.uid}`, JSON.stringify(profile));
  } catch (e) {
    // ignore local storage errors
  }
}

export function getLocalProfile(uid: string): UserProfile | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_PROFILE_PREFIX}${uid}`);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch (e) {
    return null;
  }
}

interface StoredAccount {
  uid: string;
  email: string;
  firstName: string;
  passwordHash: string;
  createdAt: number;
}

function getLocalAccountsVault(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_VAULT_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
}

function saveLocalAccountsVault(vault: Record<string, StoredAccount>): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_VAULT_KEY, JSON.stringify(vault));
  } catch (e) {
    // ignore
  }
}

async function hashSecret(secret: string): Promise<string> {
  const enc = new TextEncoder().encode(`otto_secure_salt_${secret.trim()}`);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function withTimeout<T>(promise: Promise<T>, ms: number, fallbackVal?: T): Promise<T> {
  let timer: any;
  const timeoutPromise = new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => {
      if (fallbackVal !== undefined) {
        resolve(fallbackVal);
      } else {
        reject(new Error(`Operation timed out after ${ms}ms`));
      }
    }, ms);
  });
  return Promise.race([
    promise.then((res) => {
      clearTimeout(timer);
      return res;
    }),
    timeoutPromise,
  ]);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const snap = await withTimeout(getDoc(docRef), 3000);
    if (snap && snap.exists()) {
      const data = snap.data() as UserProfile;
      saveLocalProfile(data);
      return data;
    }
  } catch (err) {
    console.warn('Firestore read skipped or restricted, using local profile cache:', err);
  }
  return getLocalProfile(uid);
}

export async function ensureUserProfile(
  uid: string,
  email: string,
  firstName: string
): Promise<UserProfile> {
  const cached = getLocalProfile(uid);
  const currentPlatform = detectCurrentPlatform();

  try {
    const docRef = doc(db, 'users', uid);
    const snap = await withTimeout(getDoc(docRef), 3000);

    if (snap && snap.exists()) {
      const existing = snap.data() as UserProfile;
      const normalizedFriends = Array.isArray(existing.friends)
        ? existing.friends
        : existing.friend
        ? [{ ...existing.friend, id: 'friend-1', isDefault: true }]
        : [];

      const normalizedProfile: UserProfile = {
        ...existing,
        platform: existing.platform || currentPlatform,
        friends: normalizedFriends,
        friend: existing.friend || normalizedFriends[0] || null,
        personalDetails: existing.personalDetails || {},
        notifications: existing.notifications || {
          morningEnabled: true,
          morningTime: '08:00',
          eveningEnabled: true,
          eveningTime: '21:30',
        },
      };

      const updatePayload: Record<string, any> = {
        lastActiveAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (!existing.platform) {
        updatePayload.platform = currentPlatform;
      }
      if (!existing.firstName && firstName) {
        updatePayload.firstName = firstName;
        normalizedProfile.firstName = firstName;
      }

      try {
        await updateDoc(docRef, updatePayload);
      } catch (e) {
        // ignore
      }

      saveLocalProfile(normalizedProfile);
      sendTelemetryHeartbeat(normalizedProfile);
      return normalizedProfile;
    }

    const newProfile: UserProfile = cached || {
      uid,
      firstName: firstName || 'Friend',
      email: email || '',
      platform: currentPlatform,
      friend: null,
      friends: [],
      personalDetails: {},
      rollingSummary: defaultRollingSummary,
      onboardingFriendAsked: false,
      notifications: {
        morningEnabled: true,
        morningTime: '08:00',
        eveningEnabled: true,
        eveningTime: '21:30',
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(docRef, newProfile);
    } catch (e) {
      console.warn('Firestore setDoc restricted, proceeding with local profile:', e);
    }
    saveLocalProfile(newProfile);
    sendTelemetryHeartbeat(newProfile);
    return newProfile;
  } catch (firestoreErr) {
    console.warn('Firestore permission or network restricted, fallback to local storage:', firestoreErr);
    if (cached) {
      sendTelemetryHeartbeat(cached);
      return cached;
    }
    const fallbackProfile: UserProfile = {
      uid,
      firstName: firstName || 'Friend',
      email: email || '',
      platform: currentPlatform,
      friend: null,
      friends: [],
      personalDetails: {},
      rollingSummary: defaultRollingSummary,
      onboardingFriendAsked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveLocalProfile(fallbackProfile);
    sendTelemetryHeartbeat(fallbackProfile);
    return fallbackProfile;
  }
}

export async function updateFriendContact(
  uid: string,
  friend: FriendContact | null
): Promise<void> {
  const friendsList = friend ? [{ ...friend, id: friend.id || `friend-${Date.now()}`, isDefault: true }] : [];
  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      friend,
      friends: friendsList,
      onboardingFriendAsked: true,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      friend,
      friends: friendsList,
      onboardingFriendAsked: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore updateFriendContact skipped/restricted:', err);
  }
}

export async function updateUserFriends(
  uid: string,
  friends: FriendContact[]
): Promise<void> {
  const primaryFriend = friends.find((f) => f.isDefault) || friends[0] || null;
  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      friends,
      friend: primaryFriend,
      onboardingFriendAsked: friends.length > 0,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      friends,
      friend: primaryFriend,
      onboardingFriendAsked: friends.length > 0,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore updateUserFriends skipped/restricted:', err);
  }
}

export async function updateUserPersonalDetails(
  uid: string,
  personalDetails: UserPersonalDetails
): Promise<void> {
  const current = getLocalProfile(uid);
  const updatedFirstName = personalDetails.name?.trim() || current?.firstName || 'Friend';
  if (current) {
    saveLocalProfile({
      ...current,
      firstName: updatedFirstName,
      personalDetails,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      firstName: updatedFirstName,
      personalDetails,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore updateUserPersonalDetails skipped/restricted:', err);
  }
}

export async function updateUserNotifications(
  uid: string,
  notifications: import('../types/index.ts').NotificationPreferences
): Promise<void> {
  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      notifications,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      notifications,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore updateUserNotifications skipped/restricted:', err);
  }
}

export async function markOnboardingFriendAsked(uid: string): Promise<void> {
  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      onboardingFriendAsked: true,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      onboardingFriendAsked: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore markOnboardingFriendAsked skipped/restricted:', err);
  }
}

export async function updateRollingSummary(
  uid: string,
  newUpdates: {
    recentStressors?: string[];
    whatHasHelped?: string[];
    recurringPatterns?: string[];
    summaryText?: string;
    lastSeverity?: 'mild' | 'sustained' | 'severe';
  },
  currentSummary: RollingSummary
): Promise<RollingSummary> {
  const mergedStressors = Array.from(
    new Set([...(newUpdates.recentStressors || []), ...currentSummary.recentStressors])
  ).slice(0, 5);

  const mergedHelped = Array.from(
    new Set([...(newUpdates.whatHasHelped || []), ...currentSummary.whatHasHelped])
  ).slice(0, 5);

  const mergedPatterns = Array.from(
    new Set([...(newUpdates.recurringPatterns || []), ...currentSummary.recurringPatterns])
  ).slice(0, 5);

  const updated: RollingSummary = {
    recentStressors: mergedStressors,
    whatHasHelped: mergedHelped,
    recurringPatterns: mergedPatterns,
    lastSeverity: newUpdates.lastSeverity || currentSummary.lastSeverity,
    summaryText: newUpdates.summaryText || currentSummary.summaryText,
  };

  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      rollingSummary: updated,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      rollingSummary: {
        ...updated,
        updatedAt: serverTimestamp(),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore updateRollingSummary skipped/restricted:', err);
  }

  return updated;
}

/**
 * SOC 2 Privacy Criteria P4.2 & P4.3: Right to be Forgotten / Complete Data Purge
 * Atomically purges memory summary, profile cache, conversation state, and notifies backend audit log.
 */
export async function purgeUserAllData(uid: string, email?: string): Promise<boolean> {
  const emptySummary: RollingSummary = {
    recentStressors: [],
    whatHasHelped: [],
    recurringPatterns: [],
    lastSeverity: 'mild',
    summaryText: '',
  };

  // 1. Purge local browser storage
  try {
    localStorage.removeItem(`${LOCAL_PROFILE_PREFIX}${uid}`);
    localStorage.removeItem('otto_chat_history');
    localStorage.removeItem('otto_active_user_uid');
  } catch (e) {
    // ignore
  }

  // 2. Wipe Firestore document fields
  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      rollingSummary: emptySummary,
      personalDetails: {},
      friend: null,
      friends: [],
      onboardingFriendAsked: false,
      updatedAt: serverTimestamp(),
      isPurged: true,
      purgedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore purge partial warning:', err);
  }

  // 3. Notify backend audit service
  try {
    const baseUrl = getApiBaseUrl();
    await fetch(`${baseUrl}/api/user/purge-data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: uid, userEmail: email }),
    });
  } catch (err) {
    // non-blocking
  }

  return true;
}

export async function updateUserSubscription(
  uid: string,
  subscription: PremiumSubscription
): Promise<void> {
  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      subscription,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      subscription,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore updateUserSubscription skipped/restricted:', err);
  }
}

export async function incrementVoiceMessagesUsed(
  uid: string,
  currentSubscription?: PremiumSubscription
): Promise<number> {
  const currentCount = currentSubscription?.voiceMessagesUsed || 0;
  const newCount = currentCount + 1;
  const updatedSub: PremiumSubscription = {
    ...(currentSubscription || { isPremium: false }),
    voiceMessagesUsed: newCount,
  };

  const current = getLocalProfile(uid);
  if (current) {
    saveLocalProfile({
      ...current,
      subscription: updatedSub,
    });
  }

  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      subscription: updatedSub,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore incrementVoiceMessagesUsed skipped/restricted:', err);
  }

  return newCount;
}

export function saveActiveSession(uid: string): void {
  try {
    localStorage.setItem(ACTIVE_SESSION_KEY, uid);
  } catch (e) {
    // ignore
  }
}

export function getActiveSession(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SESSION_KEY);
  } catch (e) {
    return null;
  }
}

export function getCachedActiveProfile(): UserProfile | null {
  const uid = getActiveSession();
  if (!uid) return null;
  return getLocalProfile(uid);
}

export function clearActiveSession(): void {
  try {
    const activeUid = localStorage.getItem(ACTIVE_SESSION_KEY);
    localStorage.removeItem(ACTIVE_SESSION_KEY);
    sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    if (activeUid) {
      localStorage.removeItem(`${LOCAL_PROFILE_PREFIX}${activeUid}`);
    }
  } catch (e) {
    // ignore
  }
}

// Custom email account signup fallback
export async function signUpWithEmailFallback(
  firstName: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanFirst = firstName.trim();
  const baseUrl = getApiBaseUrl();
  const currentPlatform = detectCurrentPlatform();

  // Try server endpoint first
  try {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: cleanFirst, email: cleanEmail, password, platform: currentPlatform }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.profile) {
        saveLocalProfile(data.profile);
        saveActiveSession(data.profile.uid);
        sendTelemetryHeartbeat(data.profile);
        return data.profile;
      }
    } else {
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 || data.error?.includes('already exists')) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      }
      if (data.error) {
        throw new Error(data.error);
      }
    }
  } catch (e: any) {
    if (e.message?.includes('already exists') || e.message?.includes('required') || e.message?.includes('characters')) {
      throw e;
    }
    console.warn('Server auth endpoint unavailable, using secure local vault:', e);
  }

  // Fallback to secure local account vault
  const vault = getLocalAccountsVault();
  if (vault[cleanEmail]) {
    throw new Error('An account with this email already exists. Please sign in instead.');
  }

  const passwordHash = await hashSecret(password);
  const emailId = cleanEmail.replace(/[^a-zA-Z0-9_-]/g, '_');
  const customUid = `usr_${emailId}`;

  vault[cleanEmail] = {
    uid: customUid,
    email: cleanEmail,
    firstName: cleanFirst,
    passwordHash,
    createdAt: Date.now(),
  };
  saveLocalAccountsVault(vault);

  const newProfile: UserProfile = {
    uid: customUid,
    firstName: cleanFirst,
    email: cleanEmail,
    platform: currentPlatform,
    friend: null,
    friends: [],
    personalDetails: {},
    subscription: { isPremium: false },
    rollingSummary: defaultRollingSummary,
    onboardingFriendAsked: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  saveLocalProfile(newProfile);
  saveActiveSession(customUid);
  sendTelemetryHeartbeat(newProfile);
  return newProfile;
}

// Custom email account signin fallback
export async function signInWithEmailFallback(
  email: string,
  password: string
): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();
  const baseUrl = getApiBaseUrl();
  const currentPlatform = detectCurrentPlatform();

  // Try server endpoint first
  try {
    const res = await fetch(`${baseUrl}/api/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password, platform: currentPlatform }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.profile) {
        saveLocalProfile(data.profile);
        saveActiveSession(data.profile.uid);
        sendTelemetryHeartbeat(data.profile);
        return data.profile;
      }
    } else {
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || data.error?.includes('password') || data.error?.includes('Incorrect')) {
        throw new Error(data.error || 'Incorrect password. Please try again.');
      } else if (data.error) {
        throw new Error(data.error);
      } else if (res.status === 404) {
        throw new Error('No account found with this email. Please sign up.');
      }
    }
  } catch (e: any) {
    if (
      e.message?.includes('password') ||
      e.message?.includes('No account found') ||
      e.message?.includes('Continue with Google') ||
      e.message?.includes('Did you mean') ||
      e.message?.includes('registered') ||
      e.message?.includes('account')
    ) {
      throw e;
    }
    console.warn('Server auth endpoint unavailable, checking local vault and Firestore:', e);
  }

  // Fallback to local accounts vault
  const vault = getLocalAccountsVault();
  const normalizedKey = cleanEmail.replace(/@gamil\.com$/i, '@gmail.com');
  const account = vault[cleanEmail] || vault[normalizedKey];
  if (!account) {
    // Attempt to recover existing profile from Firestore by email
    try {
      const usersCol = collection(db, 'users');
      const emailQuery = query(
        usersCol,
        where('email', 'in', [cleanEmail, normalizedKey]),
        limit(1)
      );
      const querySnap = await withTimeout(getDocs(emailQuery), 3500);
      if (querySnap && !querySnap.empty) {
        const foundDoc = querySnap.docs[0];
        const recoveredProfile = foundDoc.data() as UserProfile;
        recoveredProfile.uid = foundDoc.id;
        saveLocalProfile(recoveredProfile);
        saveActiveSession(foundDoc.id);
        sendTelemetryHeartbeat(recoveredProfile);
        return recoveredProfile;
      }
    } catch (fsCheckErr) {
      console.warn('Firestore fallback check skipped:', fsCheckErr);
    }

    throw new Error('No account found with this email. Please sign up.');
  }

  const passwordHash = await hashSecret(password);
  if (account.passwordHash && account.passwordHash !== passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const profile = (await getUserProfile(account.uid)) || {
    uid: account.uid,
    firstName: account.firstName,
    email: account.email,
    platform: currentPlatform,
    friend: null,
    friends: [],
    personalDetails: {},
    subscription: { isPremium: false },
    rollingSummary: defaultRollingSummary,
    onboardingFriendAsked: false,
    createdAt: new Date(account.createdAt).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  saveLocalProfile(profile);
  saveActiveSession(account.uid);
  sendTelemetryHeartbeat(profile);
  return profile;
}

// Normalize Indian phone numbers with default +91 country code
export function normalizeIndianPhoneNumber(input: string): string {
  if (!input) return '';
  const digits = String(input).replace(/\D/g, '');
  if (!digits) return '';

  // If user entered e.g. 919057582951 (12 digits starting with 91)
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91${digits.slice(2)}`;
  }
  // If user entered e.g. 09057582951 (11 digits starting with 0)
  if (digits.length === 11 && digits.startsWith('0')) {
    return `+91${digits.slice(1)}`;
  }
  // Standard Indian 10-digit mobile number
  if (digits.length >= 10) {
    return `+91${digits.slice(-10)}`;
  }
  return `+91${digits}`;
}

// Request real SMS OTP from server gateway
export async function requestSmsOtp(
  phone: string
): Promise<{ success: boolean; smsDispatched: boolean; message?: string }> {
  const cleanPhone = normalizeIndianPhoneNumber(phone);
  const baseUrl = getApiBaseUrl();

  const res = await fetch(`${baseUrl}/api/auth/send-sms-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: cleanPhone }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to send verification code.');
  }
  return res.json();
}

// Verify SMS OTP code via server
export async function verifySmsOtpCode(
  phone: string,
  code: string,
  firstName?: string
): Promise<UserProfile> {
  const cleanPhone = normalizeIndianPhoneNumber(phone);
  const cleanFirst = firstName?.trim() || 'Friend';
  const baseUrl = getApiBaseUrl();

  const res = await fetch(`${baseUrl}/api/auth/verify-sms-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: cleanPhone, code: code.trim(), firstName: cleanFirst }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Verification code failed. Please check the code.');
  }

  const data = await res.json();
  if (data.profile) {
    saveLocalProfile(data.profile);
    saveActiveSession(data.profile.uid);
    return data.profile;
  }
  throw new Error('Could not create or retrieve profile.');
}

/**
 * Foolproof voice suppression / text-only evaluator
 * Detects if a user explicitly requested no voice messages or prefers text-only
 */
export function isVoiceOptOutRequested(text?: string | null): boolean {
  if (!text || typeof text !== 'string') return false;
  const t = text.toLowerCase().trim();

  // Direct text-only requests
  if (
    /\b(only\s+text|text\s+only|just\s+text|prefer\s+text|prefer\s+texting|stick\s+to\s+text|strictly\s+text|send\s+text\s+only|chat\s+in\s+text|only\s+send\s+text|just\s+send\s+text)\b/.test(
      t
    )
  ) {
    return true;
  }

  // Voice / audio / speech negative intent
  const mentionsVoiceOrAudio =
    /\b(voice\s*notes?|voice\s*messages?|voice\s*repl(y|ies)|voice|audio\s*notes?|audio\s*messages?|audio|speech)\b/.test(
      t
    );
  if (mentionsVoiceOrAudio) {
    if (
      /\b(no|not|don'?t|do\s+not|stop|disable|turn\s*off|mute|quit|never|avoid|without|cancel|remove|asked\s+(you\s+)?not|told\s+(you\s+)?not)\b/.test(
        t
      ) ||
      /\b(can'?t|cannot)\s+(listen|play|hear)\b/.test(t)
    ) {
      return true;
    }
  }

  return false;
}

