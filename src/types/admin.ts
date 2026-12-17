export type UserAccountStatus = 'active' | 'restricted' | 'suspended';

export interface UserUsageMetrics {
  userId: string;
  userEmail: string;
  userName: string;
  authProvider: 'google' | 'email' | 'phone';
  platform?: 'android' | 'web' | 'pwa';
  personalDetails?: any;
  registeredAt: number;
  lastActiveAt: number;
  isOnlineOrRecent: boolean;
  status: UserAccountStatus;
  isRestricted?: boolean;
  restrictionReason?: string;
  dailyMessagesLimit?: number;
  chatMessagesCount: number;
  chatRequestsCount: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  voiceNotesCount: number;
  groundingUsedCount: number;
  helpMeSayThisCount: number;
  isPremium: boolean;
  planName: string;
  estimatedCostINR: number;
  costBreakdownINR: {
    chatTokens: number;
    voiceAudio: number;
    dbOps: number;
  };
}

export interface SystemControlsConfig {
  isEmergencyAiPaused: boolean;
  isVoiceGenerationDisabled: boolean;
  maxDailyMessagesCap: number;
  systemAnnouncement: string;
}

export interface SmsQuotaMetrics {
  usedCount: number;
  totalFreeQuota: number; // 10,000 monthly free tier
  remainingQuota: number;
  quotaResetCycle: string;
  costIncurredINR: number;
  overageRateINR: number;
  lastSmsSentAt?: number;
}

export interface PaymentRecord {
  paymentId: string;
  orderId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  type: 'support' | 'subscription' | 'pass';
  tierLabel: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: 'PAID' | 'SUCCESS' | 'FAILED' | 'PENDING';
  timestamp: number;
  note?: string;
  platform?: 'web' | 'android' | 'pwa';
}

export interface EarningsOverview {
  totalGrossEarningsINR: number;
  supportEarningsINR: number;
  subscriptionEarningsINR: number;
  passEarningsINR: number;
  estimatedGatewayFeesINR: number;
  netEarningsINR: number;
  totalTransactionsCount: number;
  supportTransactionsCount: number;
  subscriptionTransactionsCount: number;
  averageSupportAmountINR: number;
  todayEarningsINR: number;
  last7DaysEarningsINR: number;
  last30DaysEarningsINR: number;
}

export interface AppAdminMetrics {
  totalRegisteredUsers: number;
  totalInstalls: number;
  estimatedUninstalls: number;
  activeUsers24h: number;
  activeUsers7d: number;
  activeUsers30d: number;
  totalChatMessages: number;
  totalChatRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  totalVoiceNotes: number;
  totalGroundingUsed: number;
  totalHelpMeSayThis: number;
  totalEstimatedCostINR: number;
  costBreakdownINR: {
    chatTokens: number;
    voiceAudio: number;
    computeAndDb: number;
  };
  smsQuota?: SmsQuotaMetrics;
  earnings?: EarningsOverview;
  payments?: PaymentRecord[];
  hourlyActivity: { hour: number; label: string; count: number }[];
  severityBreakdown: {
    mild: number;
    sustained: number;
    severe: number;
  };
  platformBreakdown: {
    android: number;
    web: number;
    pwa: number;
  };
  systemControls: SystemControlsConfig;
  users: UserUsageMetrics[];
  lastUpdated: number;
}
