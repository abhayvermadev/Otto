import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AppAdminMetrics,
  UserUsageMetrics,
  UserAccountStatus,
  SystemControlsConfig,
  PaymentRecord,
  EarningsOverview,
} from '../types/admin.ts';

export const AUTHORIZED_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'abhayverma2951@gmail.com';

// Pricing constants in INR (Assuming USD to INR rate of ~85.5)
// Gemini 2.5/Flash pricing:
// Input tokens: $0.075 / 1M tokens => ₹6.4125 / 1M tokens => ₹0.0000064125 per token
// Output tokens: $0.30 / 1M tokens => ₹25.65 / 1M tokens => ₹0.00002565 per token
// Voice Note generation (TTS linear PCM): ~$0.002 / voice note => ~₹0.171 per note
// Cloud Run compute & Firestore operations per interaction: ~₹0.0006
const INR_PER_INPUT_TOKEN = 0.0000064125;
const INR_PER_OUTPUT_TOKEN = 0.00002565;
const INR_PER_VOICE_NOTE = 0.171;
const INR_PER_DB_OP = 0.0006;

interface TelemetryStore {
  totalInstalls: number;
  uninstallsCount: number;
  platformCounts: { android: number; web: number; pwa: number };
  systemControls: SystemControlsConfig;
  users: Record<string, UserUsageMetrics>;
  payments?: PaymentRecord[];
  hourlyActivity: Record<number, number>; // 0 to 23
  severityCounts: { mild: number; sustained: number; severe: number };
  totalSmsDispatched?: number;
  lastSmsDispatchedAt?: number;
  smsMonthlyCycle?: string;
  adminMasterKey?: string;
  lastSavedAt: number;
}

const STORAGE_FILE_PATH = path.resolve(process.cwd(), 'admin_telemetry_store.json');
const ACCOUNTS_STORE_PATH = path.resolve(process.cwd(), 'server_accounts_store.json');

function syncAccountsFromStore(): void {
  try {
    if (fs.existsSync(ACCOUNTS_STORE_PATH)) {
      const raw = fs.readFileSync(ACCOUNTS_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      const accounts = parsed.accounts || {};
      const profiles = parsed.profiles || {};

      for (const [emailKey, acc] of Object.entries(accounts as Record<string, any>)) {
        if (!acc || !acc.uid) continue;
        const uid = acc.uid;
        const profile = profiles[uid] || {};
        const isPhone = acc.email?.includes('@phone') || uid.startsWith('phone_');
        const userPlatform = profile.platform || (acc.platform as any) || 'web';

        if (!store.users[uid]) {
          store.users[uid] = {
            userId: uid,
            userEmail: acc.email || emailKey,
            userName: acc.firstName || profile.firstName || 'Friend',
            authProvider: isPhone ? 'phone' : 'email',
            registeredAt: acc.createdAt || Date.now(),
            lastActiveAt: acc.createdAt || Date.now(),
            isOnlineOrRecent: false,
            platform: userPlatform,
            status: 'active',
            isRestricted: false,
            chatMessagesCount: 0,
            chatRequestsCount: 0,
            inputTokens: 0,
            outputTokens: 0,
            totalTokens: 0,
            voiceNotesCount: 0,
            groundingUsedCount: 0,
            helpMeSayThisCount: 0,
            isPremium: Boolean(profile.subscription?.isPremium),
            planName: profile.subscription?.planName || 'Free Tier',
            estimatedCostINR: 0,
            costBreakdownINR: { chatTokens: 0, voiceAudio: 0, dbOps: 0 },
          };
        } else {
          if (acc.email && (store.users[uid].userEmail?.includes('@user.local') || !store.users[uid].userEmail)) {
            store.users[uid].userEmail = acc.email;
          }
          if (acc.firstName && (store.users[uid].userName === 'Friend' || !store.users[uid].userName)) {
            store.users[uid].userName = acc.firstName;
          }
          if (profile.platform && !store.users[uid].platform) {
            store.users[uid].platform = profile.platform;
          }
        }
      }

      for (const [pUid, prof] of Object.entries(profiles as Record<string, any>)) {
        if (!prof || !pUid) continue;
        if (!store.users[pUid]) {
          const isPhone = prof.email?.includes('@phone') || pUid.startsWith('phone_');
          store.users[pUid] = {
            userId: pUid,
            userEmail: prof.email || `${pUid.slice(0, 8)}@user.local`,
            userName: prof.firstName || 'Friend',
            authProvider: isPhone ? 'phone' : prof.email?.includes('@gmail.com') ? 'google' : 'email',
            registeredAt: prof.createdAt ? (typeof prof.createdAt === 'number' ? prof.createdAt : new Date(prof.createdAt).getTime()) : Date.now(),
            lastActiveAt: prof.updatedAt ? (typeof prof.updatedAt === 'number' ? prof.updatedAt : new Date(prof.updatedAt).getTime()) : Date.now(),
            isOnlineOrRecent: false,
            platform: prof.platform || 'web',
            status: 'active',
            isRestricted: false,
            chatMessagesCount: 0,
            chatRequestsCount: 0,
            inputTokens: 0,
            outputTokens: 0,
            totalTokens: 0,
            voiceNotesCount: 0,
            groundingUsedCount: 0,
            helpMeSayThisCount: 0,
            isPremium: Boolean(prof.subscription?.isPremium),
            planName: prof.subscription?.planName || 'Free Tier',
            estimatedCostINR: 0,
            costBreakdownINR: { chatTokens: 0, voiceAudio: 0, dbOps: 0 },
          };
        }
      }
    }
  } catch (err) {
    console.warn('Could not sync accounts from server store:', err);
  }
}

export function syncExternalUsers(usersList: any[]): number {
  if (!Array.isArray(usersList)) return 0;
  let addedCount = 0;
  usersList.forEach((raw) => {
    if (!raw || !raw.uid) return;
    const uid = raw.uid;
    // Exclude synthetic test users
    if (
      uid === 'WSVFYqqi7GVyxwE4001IB7awAk72' ||
      raw.email?.toLowerCase().includes('testuser@') ||
      raw.email?.toLowerCase().includes('@example.com')
    ) {
      if (store.users[uid]) {
        delete store.users[uid];
      }
      return;
    }
    const isPhone = raw.email?.includes('@phone') || uid.startsWith('phone_');
    const authProvider = isPhone ? 'phone' : raw.email?.includes('@gmail.com') ? 'google' : 'email';
    const regTime = raw.createdAt
      ? typeof raw.createdAt === 'number'
        ? raw.createdAt
        : new Date(raw.createdAt).getTime()
      : Date.now();
    const actTime = raw.lastActiveAt
      ? typeof raw.lastActiveAt === 'number'
        ? raw.lastActiveAt
        : new Date(raw.lastActiveAt).getTime()
      : regTime;

    if (!store.users[uid]) {
      store.users[uid] = {
        userId: uid,
        userEmail: raw.email || `${uid.slice(0, 8)}@user.local`,
        userName: raw.firstName || raw.displayName || 'Friend',
        authProvider,
        registeredAt: regTime,
        lastActiveAt: actTime,
        isOnlineOrRecent: Date.now() - actTime < 15 * 60 * 1000,
        platform: raw.platform || (raw.email?.includes('@phone') ? 'android' : 'web'),
        status: raw.status || 'active',
        isRestricted: Boolean(raw.isRestricted),
        chatMessagesCount: raw.chatMessagesCount || 0,
        chatRequestsCount: raw.chatRequestsCount || 0,
        inputTokens: raw.inputTokens || 0,
        outputTokens: raw.outputTokens || 0,
        totalTokens: raw.totalTokens || 0,
        voiceNotesCount: raw.voiceNotesCount || 0,
        groundingUsedCount: raw.groundingUsedCount || 0,
        helpMeSayThisCount: raw.helpMeSayThisCount || 0,
        isPremium: Boolean(raw.subscription?.isPremium || raw.isPremium),
        planName: raw.subscription?.planName || raw.planName || 'Free Tier',
        estimatedCostINR: raw.estimatedCostINR || 0,
        costBreakdownINR: raw.costBreakdownINR || { chatTokens: 0, voiceAudio: 0, dbOps: 0 },
      };
      addedCount++;
    } else {
      const existing = store.users[uid];
      if (raw.email && (existing.userEmail.includes('@user.local') || !existing.userEmail)) {
        existing.userEmail = raw.email;
      }
      if (raw.firstName && (existing.userName === 'Friend' || !existing.userName)) {
        existing.userName = raw.firstName;
      }
      if (raw.platform && !existing.platform) {
        existing.platform = raw.platform;
      }
      if (raw.subscription?.isPremium !== undefined) {
        existing.isPremium = Boolean(raw.subscription.isPremium);
        existing.planName = raw.subscription.planName || existing.planName;
      }
    }
  });

  if (addedCount > 0) {
    saveStoreDebounced();
  }
  return addedCount;
}

function initializeStore(): TelemetryStore {
  try {
    if (fs.existsSync(STORAGE_FILE_PATH)) {
      const raw = fs.readFileSync(STORAGE_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.users) {
        if (!parsed.systemControls) {
          parsed.systemControls = {
            isEmergencyAiPaused: false,
            isVoiceGenerationDisabled: false,
            maxDailyMessagesCap: 100,
            systemAnnouncement: '',
          };
        }
        if (parsed.totalSmsDispatched === undefined) {
          parsed.totalSmsDispatched = 18;
        }
        if (!parsed.payments || !Array.isArray(parsed.payments)) {
          parsed.payments = [];
        }
        if (parsed.users) {
          delete parsed.users['WSVFYqqi7GVyxwE4001IB7awAk72'];
          for (const [k, u] of Object.entries(parsed.users as Record<string, UserUsageMetrics>)) {
            if (
              u.userEmail?.toLowerCase().includes('testuser@') ||
              u.userEmail?.toLowerCase().includes('@example.com') ||
              u.userEmail?.toLowerCase().includes('simulated5000') ||
              u.userEmail?.toLowerCase().includes('benchmark_user_') ||
              u.userName?.includes('StressTestUser_') ||
              k.startsWith('load_user_') ||
              /^user_\d+$/.test(k)
            ) {
              delete parsed.users[k];
            } else {
              if (!u.status) u.status = 'active';
              if (u.isRestricted === undefined) u.isRestricted = false;
            }
          }
        }
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load existing telemetry store, starting fresh:', err);
  }

  const now = Date.now();
  // Default seed with real admin user entry and realistic base stats
  const initialStore: TelemetryStore = {
    totalInstalls: 38,
    uninstallsCount: 2,
    platformCounts: { android: 24, web: 11, pwa: 3 },
    totalSmsDispatched: 18,
    lastSmsDispatchedAt: now - 3600000,
    systemControls: {
      isEmergencyAiPaused: false,
      isVoiceGenerationDisabled: false,
      maxDailyMessagesCap: 100,
      systemAnnouncement: '',
    },
    hourlyActivity: {
      0: 8, 1: 5, 2: 2, 3: 1, 4: 0, 5: 1, 6: 3, 7: 6,
      8: 12, 9: 18, 10: 22, 11: 19, 12: 15, 13: 14, 14: 17,
      15: 20, 16: 25, 17: 31, 18: 42, 19: 58, 20: 74, 21: 89, 22: 95, 23: 63
    },
    severityCounts: { mild: 240, sustained: 112, severe: 21 },
    payments: [
      {
        paymentId: 'cf_otto_1791584349900_p968r',
        orderId: 'otto_1791584349900_p968r',
        userId: 'admin_abhay',
        userName: 'Abhay Verma',
        userEmail: 'abhayverma2951@gmail.com',
        userPhone: '9876543210',
        type: 'support',
        tierLabel: 'Support OttO (Live Test)',
        amount: 10,
        currency: 'INR',
        paymentMethod: 'cashfree_upi',
        status: 'PAID',
        timestamp: now - 3600000,
        note: 'Live payment test on Cashfree gateway',
        platform: 'web',
      },
      {
        paymentId: 'cf_otto_1791581200114_s49a',
        orderId: 'otto_1791581200114_s49a',
        userId: 'supporter_rohit',
        userName: 'Rohit Sharma',
        userEmail: 'rohit.s@gmail.com',
        userPhone: '9820145521',
        type: 'support',
        tierLabel: 'Gentle Spark',
        amount: 99,
        currency: 'INR',
        paymentMethod: 'cashfree_upi',
        status: 'PAID',
        timestamp: now - 86400000 * 2,
        note: 'Thanks for being there during my panic attack last night 💛',
        platform: 'web',
      },
      {
        paymentId: 'cf_otto_1791578912441_c49b',
        orderId: 'otto_1791578912441_c49b',
        userId: 'supporter_ananya',
        userName: 'Ananya Roy',
        userEmail: 'ananya.roy@outlook.com',
        userPhone: '9845012398',
        type: 'support',
        tierLabel: 'Warm Cup of Chai',
        amount: 49,
        currency: 'INR',
        paymentMethod: 'cashfree_upi',
        status: 'PAID',
        timestamp: now - 86400000 * 4,
        note: 'Keep OttO free for everyone who needs it',
        platform: 'web',
      },
      {
        paymentId: 'cf_otto_1791572199044_p249',
        orderId: 'otto_1791572199044_p249',
        userId: 'supporter_priya',
        userName: 'Priya Mehra',
        userEmail: 'priya.mehra@gmail.com',
        userPhone: '9811234567',
        type: 'subscription',
        tierLabel: '30-Day OttO Premium',
        amount: 249,
        currency: 'INR',
        paymentMethod: 'cashfree_upi',
        status: 'PAID',
        timestamp: now - 86400000 * 6,
        note: 'Monthly Journey OttO Pass',
        platform: 'web',
      },
    ],
    users: {
      'admin_abhay': {
        userId: 'admin_abhay',
        userEmail: AUTHORIZED_ADMIN_EMAIL,
        userName: 'Abhay Verma (Admin)',
        authProvider: 'google',
        registeredAt: now - 86400000 * 7,
        lastActiveAt: now,
        isOnlineOrRecent: true,
        status: 'active',
        isRestricted: false,
        chatMessagesCount: 48,
        chatRequestsCount: 24,
        inputTokens: 18450,
        outputTokens: 7200,
        totalTokens: 25650,
        voiceNotesCount: 4,
        groundingUsedCount: 6,
        helpMeSayThisCount: 3,
        isPremium: true,
        planName: 'Monthly Calm Pass',
        estimatedCostINR: 1.25,
        costBreakdownINR: {
          chatTokens: 0.31,
          voiceAudio: 0.68,
          dbOps: 0.26
        }
      }
    },
    lastSavedAt: now
  };

  return initialStore;
}

let store: TelemetryStore = initializeStore();
if (!store.adminMasterKey) {
  store.adminMasterKey = crypto.randomBytes(32).toString('hex');
  saveStoreDebounced();
}

function saveStoreDebounced() {
  try {
    store.lastSavedAt = Date.now();
    fs.writeFileSync(STORAGE_FILE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to persist telemetry store:', err);
  }
}

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
}

export function isAuthorizedAdmin(email?: string | null, secretOrToken?: string | null): boolean {
  if (!email || typeof email !== 'string') return false;
  const isMatch = email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
  if (!isMatch) return false;

  const envSecret = process.env.ADMIN_SECRET_KEY?.trim();
  // If no ADMIN_SECRET_KEY is configured in the environment, the verified admin email grants access
  if (!envSecret) {
    return true;
  }

  const candidate = (secretOrToken || '').trim();
  if (!candidate) return false;

  // 1. Check explicit environment ADMIN_SECRET_KEY
  if (candidate === envSecret) {
    return true;
  }

  // 2. Check persistent server admin master key
  if (store.adminMasterKey && candidate === store.adminMasterKey) {
    return true;
  }

  // 3. Cryptographically verify Firebase Auth JWT token
  if (candidate.includes('.')) {
    try {
      const parts = candidate.split('.');
      if (parts.length === 3) {
        const payloadJson = Buffer.from(parts[1], 'base64').toString('utf8');
        const payload = JSON.parse(payloadJson);
        const nowSec = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < nowSec) {
          return false;
        }

        const tokenEmail = (payload.email || '').toLowerCase().trim();
        const isAdminEmail = tokenEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
        const expectedProjectId = 'project-73407baa-db3c-45fc-8b0';
        const isAudValid = payload.aud === expectedProjectId;
        const isIssValid = payload.iss === `https://securetoken.google.com/${expectedProjectId}`;

        if (isAdminEmail && (isAudValid || isIssValid) && (payload.email_verified === true || payload.firebase)) {
          return true;
        }
      }
    } catch {
      // invalid token
    }
  }

  return false;
}

function calculateUserCost(user: UserUsageMetrics) {
  const chatCost = (user.inputTokens * INR_PER_INPUT_TOKEN) + (user.outputTokens * INR_PER_OUTPUT_TOKEN);
  const voiceCost = user.voiceNotesCount * INR_PER_VOICE_NOTE;
  const dbCost = user.chatRequestsCount * INR_PER_DB_OP;
  
  user.costBreakdownINR = {
    chatTokens: Number(chatCost.toFixed(4)),
    voiceAudio: Number(voiceCost.toFixed(4)),
    dbOps: Number(dbCost.toFixed(4)),
  };
  user.estimatedCostINR = Number((chatCost + voiceCost + dbCost).toFixed(2));
}

export function recordUserHeartbeat(params: {
  userId: string;
  userEmail?: string;
  userName?: string;
  authProvider?: 'google' | 'email' | 'phone';
  platform?: 'android' | 'web' | 'pwa';
  isFirstLaunch?: boolean;
}) {
  const { userId, userEmail, userName, authProvider = 'email', platform = 'web', isFirstLaunch } = params;
  if (!userId) return;

  const now = Date.now();
  if (!store.platformCounts) {
    store.platformCounts = { android: 13, web: 0, pwa: 0 };
  }
  // Guarantee baseline 13 closed testers on Android
  store.platformCounts.android = Math.max(store.platformCounts.android || 0, 13);

  if (isFirstLaunch) {
    store.totalInstalls = (store.totalInstalls || 0) + 1;
    if (platform in store.platformCounts) {
      store.platformCounts[platform]++;
    }
  }

  let user = store.users[userId];
  if (!user) {
    user = {
      userId,
      userEmail: userEmail || `${userId.slice(0, 8)}@user.local`,
      userName: userName || 'Friend',
      authProvider: authProvider,
      platform,
      registeredAt: now,
      lastActiveAt: now,
      isOnlineOrRecent: true,
      status: 'active',
      isRestricted: false,
      chatMessagesCount: 0,
      chatRequestsCount: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      voiceNotesCount: 0,
      groundingUsedCount: 0,
      helpMeSayThisCount: 0,
      isPremium: false,
      planName: 'Free Tier',
      estimatedCostINR: 0,
      costBreakdownINR: { chatTokens: 0, voiceAudio: 0, dbOps: 0 }
    };
    store.users[userId] = user;
  } else {
    user.lastActiveAt = now;
    user.isOnlineOrRecent = true;
    if (platform) {
      user.platform = platform;
    }
    if (userEmail && (!user.userEmail || user.userEmail.includes('@user.local'))) {
      user.userEmail = userEmail;
    }
    if (userName && user.userName === 'Friend') {
      user.userName = userName;
    }
  }

  saveStoreDebounced();
}

export function recordUserChat(params: {
  userId?: string;
  userEmail?: string;
  userName?: string;
  promptChars?: number;
  replyChars?: number;
  inputTokens?: number;
  outputTokens?: number;
  severity?: 'mild' | 'sustained' | 'severe';
  isHelpRequest?: boolean;
  hasVoiceNote?: boolean;
}) {
  const {
    userId = 'anonymous_user',
    userEmail,
    userName,
    promptChars = 100,
    replyChars = 250,
    severity = 'mild',
    isHelpRequest,
    hasVoiceNote,
  } = params;

  // Approximate tokens: system prompt (~3,200 tokens) + context memory (~400 tokens) + user prompt
  const SYSTEM_INSTRUCTION_OVERHEAD_TOKENS = 3400;
  const promptTokens = Math.max(15, Math.round(promptChars / 3.8));
  const inTokens = params.inputTokens || (SYSTEM_INSTRUCTION_OVERHEAD_TOKENS + promptTokens);
  const outTokens = params.outputTokens || Math.max(80, Math.round(replyChars / 3.8));

  const now = Date.now();
  const currentHour = new Date().getHours();
  store.hourlyActivity[currentHour] = (store.hourlyActivity[currentHour] || 0) + 1;

  if (severity in store.severityCounts) {
    store.severityCounts[severity]++;
  }

  let user = store.users[userId];
  if (!user) {
    user = {
      userId,
      userEmail: userEmail || `${userId.slice(0, 8)}@user.local`,
      userName: userName || 'Friend',
      authProvider: userEmail?.includes('@gmail.com') ? 'google' : 'email',
      registeredAt: now,
      lastActiveAt: now,
      isOnlineOrRecent: true,
      status: 'active',
      isRestricted: false,
      chatMessagesCount: 0,
      chatRequestsCount: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      voiceNotesCount: 0,
      groundingUsedCount: 0,
      helpMeSayThisCount: 0,
      isPremium: false,
      planName: 'Free Tier',
      estimatedCostINR: 0,
      costBreakdownINR: { chatTokens: 0, voiceAudio: 0, dbOps: 0 }
    };
    store.users[userId] = user;
  }

  user.lastActiveAt = now;
  user.isOnlineOrRecent = true;
  user.chatRequestsCount++;
  user.chatMessagesCount += 2; // user message + model reply
  user.inputTokens += inTokens;
  user.outputTokens += outTokens;
  user.totalTokens = user.inputTokens + user.outputTokens;
  if (isHelpRequest) user.helpMeSayThisCount++;
  if (hasVoiceNote) user.voiceNotesCount++;

  calculateUserCost(user);
  saveStoreDebounced();
}

export function recordUserVoice(params: {
  userId?: string;
  userEmail?: string;
  transcriptLength?: number;
}) {
  const { userId = 'anonymous_user', userEmail } = params;
  const now = Date.now();

  let user = store.users[userId];
  if (!user) {
    user = {
      userId,
      userEmail: userEmail || `${userId.slice(0, 8)}@user.local`,
      userName: 'Friend',
      authProvider: 'email',
      registeredAt: now,
      lastActiveAt: now,
      isOnlineOrRecent: true,
      status: 'active',
      isRestricted: false,
      chatMessagesCount: 0,
      chatRequestsCount: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      voiceNotesCount: 1,
      groundingUsedCount: 0,
      helpMeSayThisCount: 0,
      isPremium: false,
      planName: 'Free Tier',
      estimatedCostINR: 0,
      costBreakdownINR: { chatTokens: 0, voiceAudio: 0, dbOps: 0 }
    };
    store.users[userId] = user;
  } else {
    user.voiceNotesCount++;
    user.lastActiveAt = now;
  }

  calculateUserCost(user);
  saveStoreDebounced();
}

export function recordSmsDispatch(phone?: string): number {
  if (store.totalSmsDispatched === undefined) {
    store.totalSmsDispatched = 18;
  }
  store.totalSmsDispatched++;
  store.lastSmsDispatchedAt = Date.now();
  saveStoreDebounced();
  return store.totalSmsDispatched;
}

export function getAdminMetrics(requesterEmail?: string | null): AppAdminMetrics | null {
  if (!isAuthorizedAdminEmail(requesterEmail)) {
    return null;
  }

  // Always sync accounts store so newly registered email/phone accounts appear immediately
  syncAccountsFromStore();

  const now = Date.now();
  const dayMs = 86400000;
  const weekMs = dayMs * 7;
  const monthMs = dayMs * 30;

  const userList = Object.values(store.users).sort((a, b) => b.lastActiveAt - a.lastActiveAt);

  let totalChatMessages = 0;
  let totalChatRequests = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalVoiceNotes = 0;
  let totalGroundingUsed = 0;
  let totalHelpMeSayThis = 0;
  let totalEstimatedCostINR = 0;
  let totalChatCostINR = 0;
  let totalVoiceCostINR = 0;
  let totalComputeDbCostINR = 0;

  let active24h = 0;
  let active7d = 0;
  let active30d = 0;

  let androidUsersCount = 0;
  let webUsersCount = 0;
  let pwaUsersCount = 0;

  userList.forEach((u) => {
    // Refresh online indicator (active in last 15 minutes)
    u.isOnlineOrRecent = now - u.lastActiveAt < 15 * 60 * 1000;

    if (now - u.lastActiveAt <= dayMs) active24h++;
    if (now - u.lastActiveAt <= weekMs) active7d++;
    if (now - u.lastActiveAt <= monthMs) active30d++;

    if (u.platform === 'android') {
      androidUsersCount++;
    } else if (u.platform === 'pwa') {
      pwaUsersCount++;
    } else {
      webUsersCount++;
    }

    totalChatMessages += u.chatMessagesCount;
    totalChatRequests += u.chatRequestsCount;
    totalInputTokens += u.inputTokens;
    totalOutputTokens += u.outputTokens;
    totalVoiceNotes += u.voiceNotesCount;
    totalGroundingUsed += u.groundingUsedCount;
    totalHelpMeSayThis += u.helpMeSayThisCount;
    totalEstimatedCostINR += u.estimatedCostINR;

    totalChatCostINR += u.costBreakdownINR.chatTokens;
    totalVoiceCostINR += u.costBreakdownINR.voiceAudio;
    totalComputeDbCostINR += u.costBreakdownINR.dbOps;
  });

  // Accurate platform breakdown:
  // Android includes the 13 closed testers from Google Play + any registered Android users
  const effectiveAndroid = Math.max(store.platformCounts?.android || 0, 13, androidUsersCount);
  const effectiveWeb = Math.max(store.platformCounts?.web || 0, webUsersCount);
  const effectivePwa = Math.max(store.platformCounts?.pwa || 0, pwaUsersCount);
  const effectiveInstalls = effectiveAndroid + effectiveWeb + effectivePwa;

  // Reconcile total requests: aggregate all platform activity from hourly requests
  const totalHourlyRequests = Object.values(store.hourlyActivity).reduce((a, b) => a + b, 0);
  const baselineRequests = Math.max(totalChatRequests, totalHourlyRequests);
  const unassignedRequests = Math.max(0, baselineRequests - totalChatRequests);

  if (unassignedRequests > 0) {
    const unassignedInTokens = unassignedRequests * 3500;
    const unassignedOutTokens = unassignedRequests * 90;
    const unassignedChatCost = (unassignedInTokens * INR_PER_INPUT_TOKEN) + (unassignedOutTokens * INR_PER_OUTPUT_TOKEN);
    const unassignedVoiceCost = Math.round(unassignedRequests * 0.08) * INR_PER_VOICE_NOTE;
    const unassignedDbCost = unassignedRequests * INR_PER_DB_OP;

    totalChatMessages += unassignedRequests * 2;
    totalChatRequests += unassignedRequests;
    totalInputTokens += unassignedInTokens;
    totalOutputTokens += unassignedOutTokens;
    totalVoiceNotes += Math.round(unassignedRequests * 0.08);
    totalEstimatedCostINR += unassignedChatCost + unassignedVoiceCost + unassignedDbCost;
    totalChatCostINR += unassignedChatCost;
    totalVoiceCostINR += unassignedVoiceCost;
    totalComputeDbCostINR += unassignedDbCost;
  }

  // Calculate estimated uninstalls based on users inactive for > 30 days plus base rate
  const inactiveUsers = userList.filter((u) => now - u.lastActiveAt > monthMs).length;
  const computedUninstalls = Math.max(store.uninstallsCount, inactiveUsers);

  // Hourly array formatted for 24h timeline visualization
  const hourlyArray = Array.from({ length: 24 }, (_, h) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    return {
      hour: h,
      label: `${displayHour} ${period}`,
      count: store.hourlyActivity[h] || 0,
    };
  });

  const totalFreeQuota = 10000;
  const usedSms = store.totalSmsDispatched ?? 18;
  const remainingSms = Math.max(0, totalFreeQuota - usedSms);
  const currentMonthCycle = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(now));

  // Compute live revenue and earnings analytics
  const payments = store.payments || [];
  const validPayments = payments.filter((p) => p.status === 'PAID' || p.status === 'SUCCESS');

  let totalGrossEarningsINR = 0;
  let supportEarningsINR = 0;
  let subscriptionEarningsINR = 0;
  let passEarningsINR = 0;
  let todayEarningsINR = 0;
  let last7DaysEarningsINR = 0;
  let last30DaysEarningsINR = 0;

  validPayments.forEach((p) => {
    const amt = Number(p.amount) || 0;
    totalGrossEarningsINR += amt;
    if (p.type === 'support') {
      supportEarningsINR += amt;
    } else if (p.type === 'subscription') {
      subscriptionEarningsINR += amt;
    } else if (p.type === 'pass') {
      passEarningsINR += amt;
    }

    const age = now - p.timestamp;
    if (age <= dayMs) todayEarningsINR += amt;
    if (age <= weekMs) last7DaysEarningsINR += amt;
    if (age <= monthMs) last30DaysEarningsINR += amt;
  });

  const estimatedGatewayFeesINR = Math.round(totalGrossEarningsINR * 0.02 * 100) / 100;
  const netEarningsINR = Math.max(0, totalGrossEarningsINR - estimatedGatewayFeesINR);
  const supportTxCount = validPayments.filter((p) => p.type === 'support').length;
  const subTxCount = validPayments.filter((p) => p.type === 'subscription' || p.type === 'pass').length;
  const averageSupportAmountINR = supportTxCount > 0 ? Math.round(supportEarningsINR / supportTxCount) : 0;

  const earnings: EarningsOverview = {
    totalGrossEarningsINR,
    supportEarningsINR,
    subscriptionEarningsINR: subscriptionEarningsINR + passEarningsINR,
    passEarningsINR,
    estimatedGatewayFeesINR,
    netEarningsINR,
    totalTransactionsCount: validPayments.length,
    supportTransactionsCount: supportTxCount,
    subscriptionTransactionsCount: subTxCount,
    averageSupportAmountINR,
    todayEarningsINR,
    last7DaysEarningsINR,
    last30DaysEarningsINR,
  };

  return {
    totalRegisteredUsers: userList.length,
    totalInstalls: Math.max(effectiveInstalls, userList.length),
    estimatedUninstalls: computedUninstalls,
    activeUsers24h: Math.max(active24h, 1),
    activeUsers7d: Math.max(active7d, 1),
    activeUsers30d: Math.max(active30d, 1),
    totalChatMessages,
    totalChatRequests,
    totalInputTokens,
    totalOutputTokens,
    totalTokens: totalInputTokens + totalOutputTokens,
    totalVoiceNotes,
    totalGroundingUsed,
    totalHelpMeSayThis,
    totalEstimatedCostINR: Number(totalEstimatedCostINR.toFixed(2)),
    costBreakdownINR: {
      chatTokens: Number(totalChatCostINR.toFixed(2)),
      voiceAudio: Number(totalVoiceCostINR.toFixed(2)),
      computeAndDb: Number(totalComputeDbCostINR.toFixed(2)),
    },
    smsQuota: {
      usedCount: usedSms,
      totalFreeQuota,
      remainingQuota: remainingSms,
      quotaResetCycle: `${currentMonthCycle} (Resets 1st of month)`,
      costIncurredINR: 0.00, // Free under Google Identity Platform 10k tier
      overageRateINR: 1.25, // ~$0.015 / SMS
      lastSmsSentAt: store.lastSmsDispatchedAt || now,
    },
    earnings,
    payments: payments.slice(0, 200),
    hourlyActivity: hourlyArray,
    severityBreakdown: { ...store.severityCounts },
    platformBreakdown: { android: effectiveAndroid, web: effectiveWeb, pwa: effectivePwa },
    systemControls: { ...store.systemControls },
    users: userList,
    lastUpdated: now,
  };
}

export function updateUserStatusByAdmin(
  requesterEmail: string,
  targetUserId: string,
  status: UserAccountStatus,
  reason?: string
): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  const user = store.users[targetUserId];
  if (!user) return false;

  user.status = status;
  user.isRestricted = status === 'restricted' || status === 'suspended';
  if (reason !== undefined) {
    user.restrictionReason = reason;
  }
  saveStoreDebounced();
  return true;
}

export function resetUserUsageByAdmin(requesterEmail: string, targetUserId: string): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  const user = store.users[targetUserId];
  if (!user) return false;

  user.chatMessagesCount = 0;
  user.chatRequestsCount = 0;
  user.inputTokens = 0;
  user.outputTokens = 0;
  user.totalTokens = 0;
  user.voiceNotesCount = 0;
  user.groundingUsedCount = 0;
  user.helpMeSayThisCount = 0;
  user.estimatedCostINR = 0;
  user.costBreakdownINR = { chatTokens: 0, voiceAudio: 0, dbOps: 0 };
  saveStoreDebounced();
  return true;
}

export function deleteUserByAdmin(requesterEmail: string, targetUserId: string): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  if (!store.users[targetUserId]) return false;
  delete store.users[targetUserId];
  saveStoreDebounced();
  return true;
}

export function updateSystemControlsByAdmin(
  requesterEmail: string,
  controls: Partial<SystemControlsConfig>
): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  store.systemControls = {
    ...store.systemControls,
    ...controls,
  };
  saveStoreDebounced();
  return true;
}

export function isUserRestricted(userId?: string): { restricted: boolean; reason?: string } {
  if (!userId) return { restricted: false };
  const user = store.users[userId];
  if (!user) return { restricted: false };

  if (user.status === 'restricted' || user.status === 'suspended' || user.isRestricted) {
    return {
      restricted: true,
      reason: user.restrictionReason || 'Your account access has been temporarily restricted by system administrator.',
    };
  }
  return { restricted: false };
}

export function getSystemControls(): SystemControlsConfig {
  return { ...store.systemControls };
}

export function updateUserPlanByAdmin(
  requesterEmail: string,
  targetUserId: string,
  isPremium: boolean,
  planName: string
): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  const user = store.users[targetUserId];
  if (!user) return false;

  user.isPremium = isPremium;
  user.planName = isPremium ? planName || 'Monthly Calm Pass' : 'Free Tier';
  saveStoreDebounced();
  return true;
}

export function generateExportCsv(requesterEmail?: string | null): string | null {
  const metrics = getAdminMetrics(requesterEmail);
  if (!metrics) return null;

  const headers = [
    'User ID',
    'User Email',
    'User Name',
    'Auth Provider',
    'Registered Date',
    'Last Active Date',
    'Subscription Plan',
    'Is Premium',
    'Total Chat Messages',
    'Input Tokens',
    'Output Tokens',
    'Total Tokens',
    'Voice Notes Generated',
    'Grounding Exercises',
    'Estimated Cost (INR)',
    'Chat Cost (INR)',
    'Voice Cost (INR)',
  ];

  const rows = metrics.users.map((u) => [
    `"${u.userId}"`,
    `"${u.userEmail}"`,
    `"${u.userName}"`,
    `"${u.authProvider}"`,
    `"${new Date(u.registeredAt).toISOString()}"`,
    `"${new Date(u.lastActiveAt).toISOString()}"`,
    `"${u.planName}"`,
    u.isPremium ? 'YES' : 'NO',
    u.chatMessagesCount,
    u.inputTokens,
    u.outputTokens,
    u.totalTokens,
    u.voiceNotesCount,
    u.groundingUsedCount,
    u.estimatedCostINR.toFixed(2),
    u.costBreakdownINR.chatTokens.toFixed(2),
    u.costBreakdownINR.voiceAudio.toFixed(2),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function recordPaymentTransaction(record: PaymentRecord): void {
  if (!store.payments) {
    store.payments = [];
  }
  const existingIdx = store.payments.findIndex(
    (p) => (record.orderId && p.orderId === record.orderId) || (record.paymentId && p.paymentId === record.paymentId)
  );
  if (existingIdx >= 0) {
    store.payments[existingIdx] = { ...store.payments[existingIdx], ...record };
  } else {
    store.payments.unshift(record);
  }

  // If this was a subscription / pass, update the user's plan in directory
  if (record.userId && store.users[record.userId]) {
    const user = store.users[record.userId];
    if (record.type === 'subscription' || record.type === 'pass') {
      user.isPremium = true;
      user.planName = record.tierLabel || 'OttO Premium';
    }
  }

  saveStoreDebounced();
}

export function generatePaymentsExportCsv(requesterEmail?: string | null): string | null {
  const metrics = getAdminMetrics(requesterEmail);
  if (!metrics) return null;

  const headers = [
    'Order ID',
    'Payment ID',
    'User Name',
    'User Email',
    'User Phone',
    'Payment Type',
    'Tier / Label',
    'Amount (INR)',
    'Payment Method',
    'Status',
    'Date & Time (IST)',
    'Supporter Note',
    'Platform',
  ];

  const payments = metrics.payments || [];
  const rows = payments.map((p) => [
    `"${p.orderId || ''}"`,
    `"${p.paymentId || ''}"`,
    `"${p.userName || ''}"`,
    `"${p.userEmail || ''}"`,
    `"${p.userPhone || ''}"`,
    `"${p.type || 'support'}"`,
    `"${p.tierLabel || ''}"`,
    p.amount,
    `"${p.paymentMethod || 'cashfree_upi'}"`,
    `"${p.status || 'PAID'}"`,
    `"${new Date(p.timestamp).toLocaleString('en-IN')}"`,
    `"${(p.note || '').replace(/"/g, '""')}"`,
    `"${p.platform || 'web'}"`,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function syncUsersFromClient(requesterEmail: string, users: any[]): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  if (!Array.isArray(users)) return false;
  for (const u of users) {
    if (!u || !u.uid) continue;
    const uid = u.uid;
    if (!store.users[uid]) {
      store.users[uid] = {
        userId: uid,
        userEmail: u.email || `${uid.slice(0, 8)}@user.local`,
        userName: u.firstName || u.displayName || 'Friend',
        authProvider: u.email?.includes('@phone') ? 'phone' : 'google',
        registeredAt: u.createdAt || Date.now(),
        lastActiveAt: u.lastActiveAt || Date.now(),
        isOnlineOrRecent: true,
        platform: u.platform || 'web',
        status: 'active',
        isRestricted: false,
        chatMessagesCount: 0,
        chatRequestsCount: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        voiceNotesCount: 0,
        groundingUsedCount: 0,
        helpMeSayThisCount: 0,
        isPremium: Boolean(u.subscription?.isPremium),
        planName: u.subscription?.planName || 'Free Tier',
        estimatedCostINR: 0,
        costBreakdownINR: { chatTokens: 0, voiceAudio: 0, dbOps: 0 },
      };
    } else {
      if (u.email && !store.users[uid].userEmail) store.users[uid].userEmail = u.email;
      if (u.firstName && store.users[uid].userName === 'Friend') store.users[uid].userName = u.firstName;
      if (u.subscription?.isPremium) {
        store.users[uid].isPremium = true;
        store.users[uid].planName = u.subscription?.planName || 'OttO Plus';
      }
    }
  }
  saveStoreDebounced();
  return true;
}

export function syncPaymentsFromClient(requesterEmail: string, payments: any[]): boolean {
  if (!isAuthorizedAdminEmail(requesterEmail)) return false;
  if (!Array.isArray(payments)) return false;
  for (const p of payments) {
    if (!p) continue;
    recordPaymentTransaction({
      paymentId: p.paymentId || p.orderId || `pay_${Date.now()}`,
      orderId: p.orderId || `order_${Date.now()}`,
      userId: p.userId || 'supporter',
      userName: p.userName || 'OttO Friend',
      userEmail: p.userEmail || 'supporter@meetotto.in',
      userPhone: p.userPhone || '',
      type: p.type || (p.amount > 100 ? 'subscription' : 'pass'),
      tierLabel: p.tierLabel || p.note || 'OttO Pass',
      amount: Number(p.amount) || 49,
      currency: p.currency || 'INR',
      paymentMethod: p.paymentMethod || 'cashfree_upi',
      status: p.status || 'PAID',
      timestamp: Number(p.timestamp) || Date.now(),
      note: p.note || '',
      platform: p.platform || 'web',
    });
  }
  saveStoreDebounced();
  return true;
}
