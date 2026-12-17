import { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Users,
  Download,
  RefreshCw,
  Search,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Coins,
  Activity,
  Phone,
  Mail,
  Crown,
  Smartphone,
  Globe,
  AlertTriangle,
  ChevronDown,
  Calendar,
  Sparkles,
  Info,
  Clock,
  LogOut,
  Ban,
  PlayCircle,
  PauseCircle,
  Trash2,
  RotateCcw,
  Sliders,
  Volume2,
  Radio,
  SlidersHorizontal,
  X,
  Layers,
  Heart,
  UserCheck,
  CreditCard,
  ArrowUpRight,
  Receipt,
  Coffee,
  Flame,
  Loader2,
  FileText,
} from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase.ts';
import type { AppAdminMetrics, UserUsageMetrics, UserAccountStatus, SystemControlsConfig } from '../types/admin.ts';
import type { UserProfile } from '../types/index.ts';
import { getApiBaseUrl } from '../services/apiConfig.ts';
import { OttoLogo } from './OttoLogo.tsx';

interface AdminDashboardScreenProps {
  adminProfile: UserProfile;
  onSignOut: () => void;
  onSwitchToChat?: () => void;
}

const AUTHORIZED_ADMIN_EMAIL = 'abhayverma2951@gmail.com';

type DashboardTab = 'users' | 'earnings' | 'installs' | 'controls' | 'costs' | 'calculator';

export function AdminDashboardScreen({
  adminProfile,
  onSignOut,
  onSwitchToChat,
}: AdminDashboardScreenProps) {
  const [metrics, setMetrics] = useState<AppAdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>('users');
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [firestoreUserCount, setFirestoreUserCount] = useState(0);

  // Search and filters for User Directory
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'all' | 'active' | 'restricted' | 'suspended' | 'premium' | 'free'>('all');
  const [selectedPlatformFilter, setSelectedPlatformFilter] = useState<'all' | 'android' | 'web' | 'pwa'>('all');
  const [sortBy, setSortBy] = useState<'cost' | 'tokens' | 'activity' | 'registered'>('activity');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Search and filters for Earnings & Payments Ledger
  const [paymentsSearchQuery, setPaymentsSearchQuery] = useState('');
  const [paymentsTypeFilter, setPaymentsTypeFilter] = useState<'all' | 'support' | 'subscription' | 'pass'>('all');

  // Selected user for quick action or detailed view
  const [inspectUser, setInspectUser] = useState<UserUsageMetrics | null>(null);
  const [restrictionModalUser, setRestrictionModalUser] = useState<UserUsageMetrics | null>(null);
  const [restrictionReason, setRestrictionReason] = useState('Excessive usage / policy review');
  const [planModalUser, setPlanModalUser] = useState<UserUsageMetrics | null>(null);
  const [selectedPlanChoice, setSelectedPlanChoice] = useState<'free' | 'monthly_249' | 'fortnight_149' | 'night_owl_49'>('monthly_249');
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserUsageMetrics | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // System controls state
  const [systemControls, setSystemControls] = useState<SystemControlsConfig>({
    isEmergencyAiPaused: false,
    isVoiceGenerationDisabled: false,
    maxDailyMessagesCap: 100,
    systemAnnouncement: '',
  });
  const [systemAnnouncementDraft, setSystemAnnouncementDraft] = useState('');
  const [dailyCapDraft, setDailyCapDraft] = useState(100);

  // Capacity Calculator State
  const [calcUsersCount, setCalcUsersCount] = useState<number>(1000);
  const [calcDailyMsgPerUser, setCalcDailyMsgPerUser] = useState<number>(12);
  const [calcVoicePercent, setCalcVoicePercent] = useState<number>(25);
  const [calcPlusConversion, setCalcPlusConversion] = useState<number>(6);

  const adminEmail = adminProfile?.email || AUTHORIZED_ADMIN_EMAIL;

  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  const showNotification = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  const handleDownloadReleaseZip = async () => {
    if (isDownloadingZip) return;
    setIsDownloadingZip(true);
    showNotification('Preparing Otto v2.0.3 Android release package...');
    try {
      const response = await fetch('/otto-app-v2.0.3-release.zip');
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'otto-app-v2.0.3-release.zip';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 1500);
      showNotification('✓ Otto v2.0.3 package downloaded successfully!');
    } catch (err: any) {
      console.warn('In-memory blob download fallback:', err);
      const fallbackLink = document.createElement('a');
      fallbackLink.href = '/download/release-zip';
      fallbackLink.download = 'otto-app-v2.0.3-release.zip';
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      setTimeout(() => {
        document.body.removeChild(fallbackLink);
      }, 1500);
      showNotification('✓ Download initiated');
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const [isDownloadingMemo, setIsDownloadingMemo] = useState(false);

  const handleDownloadInvestorMemo = async () => {
    if (isDownloadingMemo) return;
    setIsDownloadingMemo(true);
    showNotification('Preparing OttO Institutional Investor Memorandum...');
    try {
      const response = await fetch('/otto-investment-memo.pdf');
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'OttO-Investor-Memorandum-2026.pdf';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 1500);
      showNotification('✓ Investor Memorandum downloaded successfully!');
    } catch (err: any) {
      console.warn('In-memory PDF download fallback:', err);
      const fallbackLink = document.createElement('a');
      fallbackLink.href = '/download/investor-memo';
      fallbackLink.download = 'OttO-Investor-Memorandum-2026.pdf';
      fallbackLink.target = '_blank';
      fallbackLink.rel = 'noopener noreferrer';
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      setTimeout(() => {
        document.body.removeChild(fallbackLink);
      }, 1500);
      showNotification('✓ PDF download initiated');
    } finally {
      setIsDownloadingMemo(false);
    }
  };

  // Robust multi-route fetcher with automatic fallback and cryptographic token auth
  const apiFetch = async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
    const baseUrl = getApiBaseUrl();
    const primaryUrl = `${baseUrl}${endpoint}`;

    let authToken = '';
    try {
      if (auth?.currentUser) {
        authToken = await auth.currentUser.getIdToken();
      }
    } catch {
      // non-blocking
    }

    const headers: Record<string, string> = {
      ...((options.headers as Record<string, string>) || {}),
      'x-admin-email': adminEmail,
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
      const res = await fetch(primaryUrl, { ...options, headers });
      return res;
    } catch (primaryErr) {
      // If primary was absolute and failed (e.g. cross-origin/CORS in webview), fallback to relative
      if (baseUrl) {
        return await fetch(endpoint, { ...options, headers });
      }
      throw primaryErr;
    }
  };

  const fetchMetrics = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/admin/metrics?email=${encodeURIComponent(adminEmail)}`);

      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Access Denied: This dashboard is strictly restricted to authorized administrator.');
        }
        throw new Error(`Failed to load admin metrics (${res.status})`);
      }

      const data: AppAdminMetrics = await res.json();
      if (data) {
        const rawUsers = Array.isArray(data.users)
          ? data.users
          : (data.users && typeof data.users === 'object')
          ? Object.values(data.users)
          : [];
        data.users = rawUsers.map((u: any) => ({
          userId: u.userId || u.uid || 'unknown',
          userEmail: u.userEmail || u.email || 'user@local',
          userName: u.userName || u.firstName || 'Friend',
          authProvider: u.authProvider || 'google',
          registeredAt: Number(u.registeredAt) || Date.now(),
          lastActiveAt: Number(u.lastActiveAt) || Date.now(),
          isOnlineOrRecent: Boolean(u.isOnlineOrRecent),
          chatMessagesCount: Number(u.chatMessagesCount) || 0,
          chatRequestsCount: Number(u.chatRequestsCount) || 0,
          inputTokens: Number(u.inputTokens) || 0,
          outputTokens: Number(u.outputTokens) || 0,
          totalTokens: Number(u.totalTokens) || 0,
          voiceNotesCount: Number(u.voiceNotesCount) || 0,
          groundingUsedCount: Number(u.groundingUsedCount) || 0,
          helpMeSayThisCount: Number(u.helpMeSayThisCount) || 0,
          isPremium: Boolean(u.isPremium),
          planName: u.planName || 'Free Tier',
          estimatedCostINR: Number(u.estimatedCostINR) || 0,
          costBreakdownINR: u.costBreakdownINR || { chatTokens: 0, voiceAudio: 0, dbOps: 0 },
          platform: u.platform || 'web',
          status: u.status || 'active',
          isRestricted: Boolean(u.isRestricted),
        }));

        data.payments = Array.isArray(data.payments)
          ? data.payments
          : (data.payments && typeof data.payments === 'object')
          ? Object.values(data.payments)
          : [];

        data.hourlyActivity = Array.isArray(data.hourlyActivity) ? data.hourlyActivity : [];
      }
      setMetrics(data);
      if (data?.systemControls) {
        setSystemControls(data.systemControls);
        setSystemAnnouncementDraft(data.systemControls.systemAnnouncement || '');
        setDailyCapDraft(data.systemControls.maxDailyMessagesCap || 100);
      }
    } catch (err: any) {
      console.warn('Admin metrics fetch warning:', err);
      setError(err?.message || 'Unable to connect to telemetry server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Real-time Firestore sync: listens for newly registered users on web / Android in real time
  useEffect(() => {
    try {
      const usersCol = collection(db, 'users');
      const unsubscribe = onSnapshot(
        usersCol,
        (snapshot) => {
          setIsLiveConnected(true);
          setFirestoreUserCount(snapshot.size);
          const firestoreUsers = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              uid: docSnap.id,
              ...data,
            };
          });

          // Sync real-time Firestore user records into backend telemetry store
          if (firestoreUsers.length > 0) {
            apiFetch('/api/admin/sync-users', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                adminEmail,
                users: firestoreUsers,
              }),
            })
              .then(() => fetchMetrics())
              .catch(() => {});
          }
        },
        (err) => {
          console.warn('Firestore live listener restricted or offline:', err);
          setIsLiveConnected(false);
        }
      );
      return () => unsubscribe();
    } catch (e) {
      console.warn('Could not initialize real-time Firestore listener:', e);
    }
  }, [adminEmail]);

  // Polling fallback every 8 seconds for real-time heartbeat and token updates
  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(() => {
      fetchMetrics();
    }, 8000);
    return () => clearInterval(interval);
  }, [adminEmail]);

  // 1. Restrict or Restore user activity
  const handleUpdateUserStatus = async (targetUserId: string, newStatus: UserAccountStatus, reason?: string) => {
    setActionLoading(true);
    try {
      const res = await apiFetch('/api/admin/user-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail,
          targetUserId,
          status: newStatus,
          reason,
        }),
      });

      if (res.ok) {
        showNotification(`User status set to "${newStatus.toUpperCase()}" successfully.`);
        setRestrictionModalUser(null);
        await fetchMetrics();
      } else {
        const d = await res.json().catch(() => ({}));
        showNotification(d.error || 'Failed to update user status');
      }
    } catch (err) {
      showNotification('Network error updating user status');
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Set or Change User Plan
  const handleApplyUserPlan = async () => {
    if (!planModalUser) return;
    setActionLoading(true);
    const isPremium = selectedPlanChoice !== 'free';
    const planName =
      selectedPlanChoice === 'monthly_249'
        ? 'Monthly Calm Pass'
        : selectedPlanChoice === 'fortnight_149'
        ? 'Fortnight Pass'
        : selectedPlanChoice === 'night_owl_49'
        ? 'Night Owl 24h Pass'
        : 'Free Tier';

    try {
      const res = await apiFetch('/api/admin/user-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail,
          targetUserId: planModalUser.userId,
          isPremium,
          planName,
        }),
      });

      if (res.ok) {
        showNotification(`Plan for ${planModalUser.userName} updated to "${planName}".`);
        setPlanModalUser(null);
        await fetchMetrics();
      } else {
        showNotification('Failed to update user plan');
      }
    } catch (err) {
      showNotification('Network error updating plan');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Reset user usage
  const handleResetUserUsage = async (targetUserId: string, userName: string) => {
    setActionLoading(true);
    try {
      const res = await apiFetch('/api/admin/user-reset-usage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail,
          targetUserId,
        }),
      });

      if (res.ok) {
        showNotification(`Usage counters reset for ${userName}.`);
        await fetchMetrics();
      }
    } catch (err) {
      showNotification('Failed to reset user usage');
    } finally {
      setActionLoading(false);
    }
  };

  // 4. Delete user
  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    setActionLoading(true);
    try {
      const res = await apiFetch('/api/admin/user-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail,
          targetUserId: deleteConfirmUser.userId,
        }),
      });

      if (res.ok) {
        showNotification(`User "${deleteConfirmUser.userName}" removed.`);
        setDeleteConfirmUser(null);
        if (inspectUser?.userId === deleteConfirmUser.userId) setInspectUser(null);
        await fetchMetrics();
      }
    } catch (err) {
      showNotification('Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  };

  // 5. Update global system controls
  const handleSaveSystemControls = async (updatedControls: Partial<SystemControlsConfig>) => {
    setActionLoading(true);
    try {
      const res = await apiFetch('/api/admin/system-controls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail,
          controls: updatedControls,
        }),
      });

      if (res.ok) {
        setSystemControls((prev) => ({ ...prev, ...updatedControls }));
        showNotification('System controls updated successfully.');
        await fetchMetrics();
      } else {
        showNotification('Failed to update system controls');
      }
    } catch (err) {
      showNotification('Network error saving system controls');
    } finally {
      setActionLoading(false);
    }
  };

  // 6. Download CSV without window.open
  const handleExportCsv = () => {
    const url = `${getApiBaseUrl()}/api/admin/export-csv?email=${encodeURIComponent(adminEmail)}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = 'otto_admin_users_export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showNotification('Exporting user CSV file...');
  };

  // Filtered & Sorted Users
  const filteredUsers = useMemo(() => {
    if (!metrics?.users) return [];
    const rawList: UserUsageMetrics[] = Array.isArray(metrics.users)
      ? metrics.users
      : typeof metrics.users === 'object'
      ? (Object.values(metrics.users) as UserUsageMetrics[])
      : [];
    let list: UserUsageMetrics[] = [...rawList];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (u) =>
          (u.userName || '').toLowerCase().includes(q) ||
          (u.userEmail || '').toLowerCase().includes(q) ||
          (u.userId || '').toLowerCase().includes(q)
      );
    }

    // Status filter
    if (selectedStatusFilter === 'active') {
      list = list.filter((u) => u.status === 'active' || (!u.status && !u.isRestricted));
    } else if (selectedStatusFilter === 'restricted') {
      list = list.filter((u) => u.status === 'restricted' || u.isRestricted);
    } else if (selectedStatusFilter === 'suspended') {
      list = list.filter((u) => u.status === 'suspended');
    } else if (selectedStatusFilter === 'premium') {
      list = list.filter((u) => u.isPremium);
    } else if (selectedStatusFilter === 'free') {
      list = list.filter((u) => !u.isPremium);
    }

    // Platform filter
    if (selectedPlatformFilter !== 'all') {
      list = list.filter((u) => (u.platform || 'web') === selectedPlatformFilter);
    }

    // Sorting
    list.sort((a, b) => {
      let valA = 0;
      let valB = 0;
      if (sortBy === 'cost') {
        valA = Number(a.estimatedCostINR) || 0;
        valB = Number(b.estimatedCostINR) || 0;
      } else if (sortBy === 'tokens') {
        valA = Number(a.totalTokens) || 0;
        valB = Number(b.totalTokens) || 0;
      } else if (sortBy === 'activity') {
        valA = Number(a.lastActiveAt) || 0;
        valB = Number(b.lastActiveAt) || 0;
      } else if (sortBy === 'registered') {
        valA = Number(a.registeredAt) || 0;
        valB = Number(b.registeredAt) || 0;
      }
      return sortDirection === 'desc' ? valB - valA : valA - valB;
    });

    return list;
  }, [metrics?.users, searchQuery, selectedStatusFilter, selectedPlatformFilter, sortBy, sortDirection]);

  // Memoized payments filter for the Earnings & Support Ledger
  const filteredPayments = useMemo(() => {
    const rawList: any[] = Array.isArray(metrics?.payments)
      ? metrics.payments
      : (metrics?.payments && typeof metrics.payments === 'object')
      ? (Object.values(metrics.payments as any) as any[])
      : [];
    return rawList.filter((p: any) => {
      if (paymentsTypeFilter !== 'all') {
        if (paymentsTypeFilter === 'support' && p.type !== 'support') return false;
        if ((paymentsTypeFilter === 'subscription' || paymentsTypeFilter === 'pass') && p.type === 'support') return false;
      }
      if (paymentsSearchQuery.trim()) {
        const q = paymentsSearchQuery.toLowerCase();
        const nameMatch = (p.userName || '').toLowerCase().includes(q);
        const emailMatch = (p.userEmail || '').toLowerCase().includes(q);
        const phoneMatch = (p.userPhone || '').toLowerCase().includes(q);
        const orderMatch = (p.orderId || '').toLowerCase().includes(q);
        const noteMatch = (p.note || '').toLowerCase().includes(q);
        const tierMatch = (p.tierLabel || '').toLowerCase().includes(q);
        return nameMatch || emailMatch || phoneMatch || orderMatch || noteMatch || tierMatch;
      }
      return true;
    });
  }, [metrics?.payments, paymentsTypeFilter, paymentsSearchQuery]);

  const handleExportPaymentsCsv = async () => {
    try {
      const res = await apiFetch(`/api/admin/export-payments-csv?email=${encodeURIComponent(adminEmail)}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `otto_payments_report_${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showNotification('Payments CSV report downloaded successfully.');
      } else {
        showNotification('Failed to download payments CSV.');
      }
    } catch {
      showNotification('Network error downloading payments CSV.');
    }
  };

  // Financial simulation for 1K - 10K scalability planner
  const scalabilityPlan = useMemo(() => {
    const users = calcUsersCount;
    const dailyMsgs = calcDailyMsgPerUser;
    const monthlyTokensPerUser = dailyMsgs * 30 * (3400 + 40 + 90);
    const monthlyChatCostUser = monthlyTokensPerUser * 0.000015;
    const monthlyVoiceNotes = (dailyMsgs * 30 * (calcVoicePercent / 100));
    const monthlyVoiceCostUser = monthlyVoiceNotes * 0.171;
    const monthlyDbCostUser = dailyMsgs * 30 * 0.0006;
    const monthlyCostPerUser = monthlyChatCostUser + monthlyVoiceCostUser + monthlyDbCostUser;

    const totalMonthlyBurnINR = users * monthlyCostPerUser;
    const plusUsers = Math.round(users * (calcPlusConversion / 100));
    const grossRevenueINR = plusUsers * 299;
    const netProfitINR = grossRevenueINR - totalMonthlyBurnINR;

    return {
      monthlyBurnINR: totalMonthlyBurnINR,
      plusUsersCount: plusUsers,
      grossMonthlyRevenueINR: grossRevenueINR,
      netProfitOrLossINR: netProfitINR,
      costPerUserPerMonth: monthlyCostPerUser,
    };
  }, [calcUsersCount, calcDailyMsgPerUser, calcVoicePercent, calcPlusConversion]);

  // Derived counts
  const androidCount = metrics?.platformBreakdown?.android ?? 13;
  const webCount = metrics?.platformBreakdown?.web ?? (metrics?.totalRegisteredUsers ? Math.max(1, metrics.totalRegisteredUsers - 1) : 1);
  const totalRegisteredCount = metrics?.totalRegisteredUsers ?? 0;
  const activeNowCount = Array.isArray(metrics?.users)
    ? metrics.users.filter((u) => u.isOnlineOrRecent).length
    : 0;

  return (
    <div className="min-h-screen bg-[#0A1220] text-white flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Admin Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#0E1726]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <OttoLogo theme="midnight_blue" size="sm" showPresenceDot />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                <span>OttO</span>
                <span className="text-amber-400">Master Admin Control</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                v2.5 Full-Stack
              </span>
            </div>
            <p className="text-[11px] text-white/50 flex items-center gap-1.5">
              <span>{adminEmail}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                {isLiveConnected ? 'Real-Time Firestore Sync Active' : 'Live Syncing (8s)'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Emergency Alert Badge if paused */}
          {systemControls.isEmergencyAiPaused && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>AI CHAT PAUSED</span>
            </div>
          )}

          {/* Download Investor Memorandum PDF */}
          <button
            type="button"
            onClick={handleDownloadInvestorMemo}
            disabled={isDownloadingMemo}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-bold text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm disabled:opacity-60"
            title="Download OttO Institutional Investor Pitch & Memorandum (PDF)"
          >
            {isDownloadingMemo ? (
              <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span className="hidden sm:inline">
              {isDownloadingMemo ? 'Preparing Memo...' : 'VC Pitch (PDF)'}
            </span>
          </button>

          {/* Download Android Release ZIP */}
          <button
            type="button"
            onClick={handleDownloadReleaseZip}
            disabled={isDownloadingZip}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm disabled:opacity-60"
            title="Download Updated Android Release Bundle (v2.0.3)"
          >
            {isDownloadingZip ? (
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
            ) : (
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="hidden sm:inline">
              {isDownloadingZip ? 'Downloading v2.0.3...' : 'Android Bundle (v2.0.3)'}
            </span>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/90 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Download CSV report of all registered users"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => fetchMetrics(true)}
            disabled={refreshing}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 transition-colors cursor-pointer disabled:opacity-50"
            title="Force refresh real-time metrics"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-amber-400' : ''}`} />
          </button>

          {/* Switch to Otto Companion Chat */}
          {onSwitchToChat && (
            <button
              type="button"
              onClick={onSwitchToChat}
              className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Open Otto Chat as Admin"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Chat</span>
            </button>
          )}

          {/* Sign Out */}
          <button
            type="button"
            onClick={onSignOut}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Sign out of Admin Console"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Action Notification Toast */}
      {actionSuccess && (
        <div
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-emerald-500 text-white text-xs font-bold shadow-2xl flex items-center gap-2 border border-emerald-400 transition-all duration-200 animate-in fade-in"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {/* Total Registered Accounts */}
          <div className="p-4 rounded-2xl bg-[#14223A] border border-white/10 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-white/60 mb-2">
              <span className="text-xs font-medium">All Registered</span>
              <Users className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{totalRegisteredCount}</div>
              <div className="text-[11px] text-emerald-400 mt-0.5">Live Database</div>
            </div>
          </div>

          {/* Android App Downloads & Testers */}
          <div className="p-4 rounded-2xl bg-[#14223A] border border-amber-400/20 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-amber-300 mb-2">
              <span className="text-xs font-bold">Android Installs</span>
              <Smartphone className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-amber-300">{androidCount}</div>
              <div className="text-[11px] text-amber-200/80 mt-0.5">13 Closed Testers</div>
            </div>
          </div>

          {/* Web Version Users */}
          <div className="p-4 rounded-2xl bg-[#14223A] border border-white/10 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-white/60 mb-2">
              <span className="text-xs font-medium">Web Users</span>
              <Globe className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{webCount}</div>
              <div className="text-[11px] text-blue-300 mt-0.5">Browser &amp; Desktop</div>
            </div>
          </div>

          {/* Active Users (24h / Real-Time Live) */}
          <div className="p-4 rounded-2xl bg-[#14223A] border border-white/10 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-white/60 mb-2">
              <span className="text-xs font-medium">Active (24h / Live)</span>
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">
                {metrics?.activeUsers24h ?? '...'}{' '}
                <span className="text-xs font-normal text-emerald-400">({activeNowCount} online)</span>
              </div>
              <div className="text-[11px] text-emerald-400 mt-0.5">Real-time presence</div>
            </div>
          </div>

          {/* Gemini AI Tokens */}
          <div className="p-4 rounded-2xl bg-[#14223A] border border-white/10 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-white/60 mb-2">
              <span className="text-xs font-medium">Gemini Tokens</span>
              <Cpu className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-xl font-black text-amber-300">
                {metrics ? (metrics.totalTokens > 1000 ? `${(metrics.totalTokens / 1000).toFixed(1)}k` : metrics.totalTokens) : '...'}
              </div>
              <div className="text-[11px] text-white/50 mt-0.5">
                In: {metrics?.totalInputTokens ?? 0} • Out: {metrics?.totalOutputTokens ?? 0}
              </div>
            </div>
          </div>

          {/* Calming Voice Notes */}
          <div className="p-4 rounded-2xl bg-[#14223A] border border-white/10 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-white/60 mb-2">
              <span className="text-xs font-medium">Voice Notes</span>
              <Volume2 className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-rose-300">{metrics?.totalVoiceNotes ?? 0}</div>
              <div className="text-[11px] text-white/50 mt-0.5">TTS Audio synthesized</div>
            </div>
          </div>

          {/* Gross Revenue in INR */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-[#14223A] border border-emerald-400/30 flex flex-col justify-between shadow-lg shadow-emerald-500/5">
            <div className="flex items-center justify-between text-emerald-300 mb-2">
              <span className="text-xs font-bold">Gross Revenue</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-300">
                ₹{(metrics?.earnings?.totalGrossEarningsINR ?? 0).toFixed(2)}
              </div>
              <div className="text-[11px] text-emerald-200/70 mt-0.5">
                Support: ₹{(metrics?.earnings?.supportEarningsINR ?? 0).toFixed(0)}
              </div>
            </div>
          </div>

          {/* Total Estimated Cost in INR */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-[#14223A] border border-amber-400/30 flex flex-col justify-between shadow-lg shadow-amber-500/5">
            <div className="flex items-center justify-between text-amber-300 mb-2">
              <span className="text-xs font-bold">Total Cost (INR)</span>
              <Coins className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-amber-300">
                ₹{(metrics?.totalEstimatedCostINR ?? 0).toFixed(2)}
              </div>
              <div className="text-[11px] text-amber-200/70 mt-0.5">
                Tokens ₹{(metrics?.costBreakdownINR?.chatTokens ?? 0).toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'users'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Directory &amp; Permissions</span>
            <span className="px-1.5 py-0.2 rounded-md bg-black/20 text-[10px]">
              {filteredUsers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('earnings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'earnings'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Earnings &amp; Support Ledger</span>
            <span className="px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px]">
              ₹{(metrics?.earnings?.totalGrossEarningsINR || 0).toLocaleString()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('installs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'installs'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>App Downloads &amp; Platforms</span>
            <span className="px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-300 text-[10px]">
              13 Android Testers
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('controls')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'controls'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Emergency Kill-Switches</span>
            {systemControls.isEmergencyAiPaused && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('costs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'costs'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>Cost &amp; SMS Quota</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('calculator')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'calculator'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Scalability Planner</span>
          </button>
        </div>

        {/* TAB 1: USER DIRECTORY & RESTRICTIONS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, or user ID..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#14223A] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400/50"
                />
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2 overflow-x-auto">
                {/* Platform filter */}
                <select
                  value={selectedPlatformFilter}
                  onChange={(e) => setSelectedPlatformFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl bg-[#14223A] border border-white/10 text-xs text-white/80 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Platforms</option>
                  <option value="android">📱 Android App (Closed Testers)</option>
                  <option value="web">🌐 Web Browser</option>
                  <option value="pwa">📱 PWA</option>
                </select>

                {/* Status filter */}
                <select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl bg-[#14223A] border border-white/10 text-xs text-white/80 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="restricted">Restricted Activity</option>
                  <option value="suspended">Suspended Accounts</option>
                  <option value="premium">Plus Pass (Premium)</option>
                  <option value="free">Free Tier</option>
                </select>

                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 rounded-xl bg-[#14223A] border border-white/10 text-xs text-white/80 focus:outline-none cursor-pointer"
                >
                  <option value="activity">Sort: Recent Activity</option>
                  <option value="registered">Sort: Registered Date</option>
                  <option value="cost">Sort: Estimated INR Burn</option>
                  <option value="tokens">Sort: Total Tokens Used</option>
                </select>

                <button
                  type="button"
                  onClick={() => setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                  className="px-2.5 py-2 rounded-xl bg-[#14223A] border border-white/10 text-xs text-white/80 hover:bg-white/10 cursor-pointer"
                  title="Toggle sort direction"
                >
                  {sortDirection === 'desc' ? 'High ↓' : 'Low ↑'}
                </button>
              </div>
            </div>

            {/* Users Table / List */}
            <div className="rounded-2xl bg-[#14223A] border border-white/10 overflow-hidden shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0F1A2E] text-white/50 border-b border-white/10 font-semibold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-3">Platform</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Plan</th>
                      <th className="py-3 px-3">Tokens / Messages</th>
                      <th className="py-3 px-3">Voice Notes</th>
                      <th className="py-3 px-3">Estimated Burn</th>
                      <th className="py-3 px-3">Last Active</th>
                      <th className="py-3 px-4 text-right">Admin Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-10 text-center text-white/40">
                          No users matched your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => {
                        const isRestricted = user.status === 'restricted' || user.isRestricted;
                        const isSuspended = user.status === 'suspended';
                        const isAndroid = user.platform === 'android';

                        return (
                          <tr key={user.userId} className="hover:bg-white/5 transition-colors">
                            {/* User details */}
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-300 font-bold flex items-center justify-center shrink-0">
                                  {user.userName?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-white flex items-center gap-1.5 truncate">
                                    <span>{user.userName}</span>
                                    {user.userEmail === AUTHORIZED_ADMIN_EMAIL && (
                                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                        Owner
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-white/50 truncate flex items-center gap-1.5">
                                    <span>{user.userEmail}</span>
                                    <span className="text-[10px] px-1 rounded bg-white/5 text-white/40">
                                      {user.authProvider}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Platform Badge */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              {isAndroid ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                                  <Smartphone className="w-3 h-3 text-amber-400" />
                                  <span>Android App</span>
                                </span>
                              ) : user.platform === 'pwa' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold">
                                  <Smartphone className="w-3 h-3 text-purple-400" />
                                  <span>PWA</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-semibold">
                                  <Globe className="w-3 h-3 text-sky-400" />
                                  <span>Web Browser</span>
                                </span>
                              )}
                            </td>

                            {/* Status */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              {isSuspended ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold">
                                  <Ban className="w-3 h-3" />
                                  Suspended
                                </span>
                              ) : isRestricted ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                                  <AlertTriangle className="w-3 h-3" />
                                  Restricted
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Active
                                </span>
                              )}
                            </td>

                            {/* Plan */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              {user.isPremium ? (
                                <button
                                  type="button"
                                  onClick={() => setPlanModalUser(user)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 text-[10px] font-bold border border-amber-400/30 hover:bg-amber-400/30 cursor-pointer"
                                  title="Change subscription plan"
                                >
                                  <Crown className="w-3 h-3 text-amber-400" />
                                  <span>{user.planName || 'Plus Pass'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setPlanModalUser(user)}
                                  className="text-white/50 text-[11px] hover:text-white hover:underline cursor-pointer"
                                  title="Upgrade to Premium tier"
                                >
                                  Free Tier
                                </button>
                              )}
                            </td>

                            {/* Tokens */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="font-mono text-white font-medium">
                                {Number(user.totalTokens || 0).toLocaleString()} tokens
                              </div>
                              <div className="text-[10px] text-white/40">
                                {user.chatMessagesCount || 0} messages
                              </div>
                            </td>

                            {/* Voice notes */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="font-mono text-white/80">{user.voiceNotesCount || 0} notes</span>
                            </td>

                            {/* Estimated Burn */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="font-bold text-amber-300">
                                ₹{Number(user.estimatedCostINR || 0).toFixed(2)}
                              </div>
                            </td>

                            {/* Last Active */}
                            <td className="py-3 px-3 whitespace-nowrap text-white/60 text-[11px]">
                              {user.isOnlineOrRecent ? (
                                <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                  Online now
                                </span>
                              ) : (
                                new Date(user.lastActiveAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              )}
                            </td>

                            {/* Admin Actions */}
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Inspect User Details */}
                                <button
                                  type="button"
                                  onClick={() => setInspectUser(user)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                                  title="View personal profile details"
                                >
                                  <Info className="w-3.5 h-3.5 text-sky-400" />
                                </button>

                                {/* Restrict / Restore Activity Button */}
                                <button
                                  type="button"
                                  onClick={() => setRestrictionModalUser(user)}
                                  disabled={actionLoading}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                    isRestricted || isSuspended
                                      ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                                      : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30'
                                  }`}
                                  title="Restrict or restore user account"
                                >
                                  {isRestricted || isSuspended ? 'Unrestrict' : 'Restrict'}
                                </button>

                                {/* Change Plan */}
                                <button
                                  type="button"
                                  onClick={() => setPlanModalUser(user)}
                                  disabled={actionLoading}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
                                  title="Manage subscription tier"
                                >
                                  <Crown className={`w-3.5 h-3.5 ${user.isPremium ? 'text-amber-400' : 'text-white/40'}`} />
                                </button>

                                {/* Reset Usage */}
                                <button
                                  type="button"
                                  onClick={() => handleResetUserUsage(user.userId, user.userName)}
                                  disabled={actionLoading}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
                                  title="Reset tokens & cost counter"
                                >
                                  <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
                                </button>

                                {/* Delete User */}
                                {user.userEmail !== AUTHORIZED_ADMIN_EMAIL && (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmUser(user)}
                                    disabled={actionLoading}
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                                    title="Delete user"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EARNINGS & SUPPORT LEDGER */}
        {activeTab === 'earnings' && (
          <div className="space-y-6">
            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Gross Revenue */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-[#14223A] border border-emerald-400/30 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between text-emerald-300 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Gross Total Revenue</span>
                  <Coins className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-emerald-300">
                    ₹{(metrics?.earnings?.totalGrossEarningsINR || 0).toFixed(2)}
                  </div>
                  <div className="text-[11px] text-emerald-200/70 mt-1 flex flex-wrap gap-x-2">
                    <span>Support: ₹{(metrics?.earnings?.supportEarningsINR || 0).toFixed(0)}</span>
                    <span>·</span>
                    <span>Passes/Subs: ₹{((metrics?.earnings?.totalGrossEarningsINR || 0) - (metrics?.earnings?.supportEarningsINR || 0)).toFixed(0)}</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Net Take-Home */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-500/20 via-cyan-500/10 to-[#14223A] border border-teal-400/30 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between text-teal-300 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Estimated Net Profit</span>
                  <TrendingUp className="w-4 h-4 text-teal-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-teal-300">
                    ₹{(metrics?.earnings?.netEarningsINR || 0).toFixed(2)}
                  </div>
                  <div className="text-[11px] text-teal-200/70 mt-1">
                    Gateway Fees: -₹{(metrics?.earnings?.estimatedGatewayFeesINR || 0).toFixed(2)} (~2%)
                  </div>
                </div>
              </div>

              {/* Card 3: Support Impact */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-500/20 via-pink-500/10 to-[#14223A] border border-rose-400/30 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between text-rose-300 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Support OttO Gifts</span>
                  <Heart className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-rose-300">
                    {metrics?.earnings?.supportTransactionsCount || 0}
                  </div>
                  <div className="text-[11px] text-rose-200/70 mt-1">
                    Avg Gift: ₹{(metrics?.earnings?.averageSupportAmountINR || 0).toFixed(0)} · Total: ₹{(metrics?.earnings?.supportEarningsINR || 0).toFixed(0)}
                  </div>
                </div>
              </div>

              {/* Card 4: Recent Velocity */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-[#14223A] border border-amber-400/30 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between text-amber-300 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Recent Velocity</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <div className="text-2xl font-black text-amber-300">
                    ₹{(metrics?.earnings?.todayEarningsINR || 0).toFixed(0)}{' '}
                    <span className="text-xs font-normal text-amber-200/70">today</span>
                  </div>
                  <div className="text-[11px] text-amber-200/70 mt-1">
                    7-Day: ₹{(metrics?.earnings?.last7DaysEarningsINR || 0).toFixed(0)} · 30-Day: ₹{(metrics?.earnings?.last30DaysEarningsINR || 0).toFixed(0)}
                  </div>
                </div>
              </div>
            </div>

            {/* Ledger Filters & Search */}
            <div className="p-5 rounded-2xl bg-[#14223A] border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    value={paymentsSearchQuery}
                    onChange={(e) => setPaymentsSearchQuery(e.target.value)}
                    placeholder="Search supporter, email, order ID, or note..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0F1B2E] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-emerald-400/50"
                  />
                </div>

                {/* Filters & Export */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={paymentsTypeFilter}
                    onChange={(e) => setPaymentsTypeFilter(e.target.value as any)}
                    className="px-3 py-2 rounded-xl bg-[#0F1B2E] border border-white/10 text-xs text-white/80 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Transactions ({metrics?.payments?.length || 0})</option>
                    <option value="support">❤️ Support OttO Only</option>
                    <option value="pass">🎟️ OttO Passes Only</option>
                    <option value="subscription">⭐ OttO Premium Only</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleExportPaymentsCsv}
                    className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Payments CSV</span>
                  </button>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs text-white/80">
                  <thead className="bg-[#0F1B2E] text-white/60 font-semibold border-b border-white/10">
                    <tr>
                      <th className="px-4 py-3">Date &amp; Time (IST)</th>
                      <th className="px-4 py-3">Supporter / User</th>
                      <th className="px-4 py-3">Category &amp; Tier</th>
                      <th className="px-4 py-3">Order / Reference ID</th>
                      <th className="px-4 py-3">Gateway</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3">Supporter Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-white/40">
                          <div className="max-w-md mx-auto space-y-2">
                            <CreditCard className="w-8 h-8 text-white/20 mx-auto mb-1" />
                            <div className="text-sm font-semibold text-white/70">
                              {paymentsSearchQuery ? 'No transactions match your search' : 'No transactions recorded yet'}
                            </div>
                            <p className="text-xs text-white/50 leading-relaxed">
                              When users click <strong className="text-amber-300">Support OttO</strong> or subscribe on Web (via Cashfree UPI/Cards) or in the Android App (via Google Play Billing), live transactions will appear here with instant gross and net revenue tracking.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((p) => {
                        const dateFormatted = new Date(p.timestamp).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        });
                        const isSupport = p.type === 'support';

                        return (
                          <tr key={p.orderId || p.paymentId || Math.random()} className="hover:bg-white/5 transition-colors">
                            <td className="px-4 py-3 whitespace-nowrap text-white/60 font-mono text-[11px]">
                              {dateFormatted}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-white flex items-center gap-1.5">
                                {isSupport ? <Heart className="w-3 h-3 text-rose-400 shrink-0" /> : <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                                <span>{p.userName || 'Supporter'}</span>
                              </div>
                              <div className="text-[11px] text-white/50 font-mono">
                                {p.userEmail || p.userPhone || 'Anonymous'}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isSupport
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                }`}
                              >
                                {p.tierLabel || (isSupport ? 'Support OttO' : 'OttO Premium')}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-white/60">
                              <div title={p.orderId}>{p.orderId ? p.orderId.slice(0, 18) + (p.orderId.length > 18 ? '...' : '') : 'N/A'}</div>
                              {p.paymentId && p.paymentId !== p.orderId && (
                                <div className="text-[10px] text-white/40">{p.paymentId.slice(0, 16)}</div>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-[11px] text-white/70">
                              <span className="capitalize">{p.paymentMethod === 'google_play' ? 'Google Play' : p.paymentMethod || 'Cashfree UPI'}</span>
                              <span className="text-[10px] text-white/40 block">({p.platform || 'web'})</span>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap font-bold text-emerald-400 font-mono">
                              ₹{Number(p.amount || 0).toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-center whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                                {p.status || 'PAID'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[11px] text-white/60 max-w-xs truncate italic">
                              {p.note ? `"${p.note}"` : '—'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: APP DOWNLOADS & PLATFORMS (Closed Testers & Web breakdown) */}
        {activeTab === 'installs' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Android Closed Testers Card */}
              <div className="p-6 rounded-2xl bg-[#14223A] border border-amber-400/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    Google Play
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Android Closed Testers</h3>
                  <div className="text-3xl font-black text-amber-300 mt-1">{androidCount} Downloads</div>
                  <p className="text-xs text-white/60 mt-1">
                    Google Play requires at least 14 testers for 14 continuous days for production access.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-white/60">Minimum Required:</span>
                    <span className="font-bold text-white">12-14 Testers</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Current Progress:</span>
                    <span className="font-bold text-emerald-400">{androidCount} / 14 Closed Testers</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadReleaseZip}
                  disabled={isDownloadingZip}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md disabled:opacity-60"
                >
                  {isDownloadingZip ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>
                    {isDownloadingZip
                      ? 'Downloading v2.0.3 Package...'
                      : 'Download v2.0.3 Android Bundle (.aab ready)'}
                  </span>
                </button>
              </div>

              {/* Web Users Card */}
              <div className="p-6 rounded-2xl bg-[#14223A] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                    <Globe className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-400/30">
                    Web App
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Web Visitors &amp; Accounts</h3>
                  <div className="text-3xl font-black text-sky-300 mt-1">{webCount} Users</div>
                  <p className="text-xs text-white/60 mt-1">
                    Desktop and mobile browser visitors using the responsive web companion.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-white/60">PWA Installs:</span>
                    <span className="font-bold text-white">{metrics?.platformBreakdown?.pwa ?? 3}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Active Web Sessions:</span>
                    <span className="font-bold text-emerald-400">{webCount} sessions</span>
                  </div>
                </div>
              </div>

              {/* Real-Time Database Connection */}
              <div className="p-6 rounded-2xl bg-[#14223A] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Firestore &amp; Server
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Database Synchronization</h3>
                  <div className="text-3xl font-black text-emerald-300 mt-1">
                    {firestoreUserCount || totalRegisteredCount} Accounts
                  </div>
                  <p className="text-xs text-white/60 mt-1">
                    Live bidirectional sync between Firestore user documents and server telemetry records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchMetrics(true)}
                  disabled={refreshing}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>Force Resync All Users</span>
                </button>
              </div>
            </div>

            {/* Institutional Investor Pitch Deck & VC Memorandum Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0F1D32] via-[#14233C] to-[#1A2E4E] border border-emerald-500/30 space-y-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-400/30 shadow-inner">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                        Seed Round Pitch Material
                      </span>
                      <span className="text-white/40 text-xs hidden sm:inline">•</span>
                      <span className="text-amber-300 text-xs font-semibold hidden sm:inline">
                        Target: $1.0M (₹8.25 Cr)
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white mt-0.5">
                      OttO Companion — Institutional Investment Memorandum
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href="/otto-investment-memo.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>View in Tab</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-white/60" />
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadInvestorMemo}
                    disabled={isDownloadingMemo}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {isDownloadingMemo ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    ) : (
                      <Download className="w-4 h-4 text-slate-950" />
                    )}
                    <span>{isDownloadingMemo ? 'Preparing...' : 'Download PDF Memo'}</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-white/70 leading-relaxed max-w-4xl">
                Official investment memorandum compiled for Venture Capital firms, Angel syndicates, and Institutional evaluators. Covers India mental wellness macroeconomic headwinds, product architecture (Capacitor + Gemini Flash + dual-rail UPI/Play billing), unit economics (88% gross margins), defensible moats vs Wysa &amp; ChatGPT, regulatory governance (DPDP Act 2023), and 3-year financial projections.
              </p>

              {/* Executive Stat Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[11px] text-white/50 font-semibold">Target Raise</div>
                  <div className="text-sm font-black text-amber-300 mt-0.5">$1.0M (₹8.25 Cr)</div>
                  <div className="text-[10px] text-white/40">Seed / Pre-Series A</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[11px] text-white/50 font-semibold">India Wellness TAM</div>
                  <div className="text-sm font-black text-emerald-300 mt-0.5">$2.4 Billion</div>
                  <div className="text-[10px] text-white/40">150M+ digital adults</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[11px] text-white/50 font-semibold">Gross Margin</div>
                  <div className="text-sm font-black text-sky-300 mt-0.5">85% – 88.5%</div>
                  <div className="text-[10px] text-white/40">Token routing leverage</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[11px] text-white/50 font-semibold">Target LTV : CAC</div>
                  <div className="text-sm font-black text-purple-300 mt-0.5">11.8 : 1</div>
                  <div className="text-[10px] text-white/40">₹1,485 LTV / ₹125 CAC</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5 col-span-2 sm:col-span-1">
                  <div className="text-[11px] text-white/50 font-semibold">Pricing Structure</div>
                  <div className="text-sm font-black text-rose-300 mt-0.5">₹49 – ₹249</div>
                  <div className="text-[10px] text-white/40">UPI Micro-Plans</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EMERGENCY CONTROLS & QUOTAS */}
        {activeTab === 'controls' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Global Kill Switches */}
            <div className="p-6 rounded-2xl bg-[#14223A] border border-white/10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Emergency Kill-Switches</h3>
                  <p className="text-xs text-white/50">Instant toggles to protect your API quota &amp; budget</p>
                </div>
              </div>

              {/* Emergency AI Pause */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Global AI Chat Freeze</div>
                  <div className="text-[11px] text-white/50 max-w-sm">
                    Temporarily pause all AI chat requests from users (useful during maintenance or unexpected traffic surges).
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveSystemControls({ isEmergencyAiPaused: !systemControls.isEmergencyAiPaused })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    systemControls.isEmergencyAiPaused
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  {systemControls.isEmergencyAiPaused ? (
                    <>
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>PAUSED</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>ACTIVE</span>
                    </>
                  )}
                </button>
              </div>

              {/* Disable Voice Notes Synthesizer */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Voice Note Audio Generation</div>
                  <div className="text-[11px] text-white/50 max-w-sm">
                    Disable TTS audio notes to save Google Cloud TTS synthesis bandwidth.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveSystemControls({ isVoiceGenerationDisabled: !systemControls.isVoiceGenerationDisabled })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    systemControls.isVoiceGenerationDisabled
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  {systemControls.isVoiceGenerationDisabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 line-through" />
                      <span>DISABLED</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>ENABLED</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quotas & Global System Announcement */}
            <div className="p-6 rounded-2xl bg-[#14223A] border border-white/10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Quotas &amp; System Announcement</h3>
                  <p className="text-xs text-white/50">Manage rate caps and in-app admin broadcasts</p>
                </div>
              </div>

              {/* Max Daily Messages Cap */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white">Default Daily Message Cap per User</label>
                  <span className="text-xs font-mono font-bold text-amber-300">{dailyCapDraft} msgs/day</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="500"
                  step="10"
                  value={dailyCapDraft}
                  onChange={(e) => setDailyCapDraft(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleSaveSystemControls({ maxDailyMessagesCap: dailyCapDraft })}
                    className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs cursor-pointer"
                  >
                    Save Cap
                  </button>
                </div>
              </div>

              {/* Global Announcement */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-amber-400" />
                  <span>In-App Announcement Banner</span>
                </label>
                <textarea
                  value={systemAnnouncementDraft}
                  onChange={(e) => setSystemAnnouncementDraft(e.target.value)}
                  placeholder="Optional notice visible to users (e.g., 'Welcome to OttO! We are in closed testing.')"
                  rows={2}
                  className="w-full p-2.5 rounded-lg bg-[#0E1726] border border-white/10 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400"
                />
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSystemAnnouncementDraft('');
                      handleSaveSystemControls({ systemAnnouncement: '' });
                    }}
                    className="text-xs text-rose-400 hover:underline cursor-pointer"
                  >
                    Clear Banner
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSystemControls({ systemAnnouncement: systemAnnouncementDraft })}
                    className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs cursor-pointer"
                  >
                    Publish Banner
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COST ANALYTICS */}
        {activeTab === 'costs' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#14223A] border border-white/10">
                <div className="text-xs text-white/50">Gemini AI Inference</div>
                <div className="text-2xl font-black text-white mt-1">
                  ₹{(metrics?.costBreakdownINR?.chatTokens ?? 0).toFixed(2)}
                </div>
                <div className="text-xs text-white/40 mt-1">
                  {(metrics?.totalInputTokens ?? 0).toLocaleString()} input tokens • {(metrics?.totalOutputTokens ?? 0).toLocaleString()} output tokens
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#14223A] border border-white/10">
                <div className="text-xs text-white/50">Voice Audio Synthesis (TTS)</div>
                <div className="text-2xl font-black text-white mt-1">
                  ₹{(metrics?.costBreakdownINR?.voiceAudio ?? 0).toFixed(2)}
                </div>
                <div className="text-xs text-white/40 mt-1">
                  {metrics?.totalVoiceNotes ?? 0} calming voice notes generated @ ~₹0.17 / note
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#14223A] border border-white/10">
                <div className="text-xs text-white/50">Cloud Run &amp; Database</div>
                <div className="text-2xl font-black text-white mt-1">
                  ₹{(metrics?.costBreakdownINR?.computeAndDb ?? 0).toFixed(2)}
                </div>
                <div className="text-xs text-white/40 mt-1">
                  Container compute &amp; Firestore session ops
                </div>
              </div>
            </div>

            {/* 10,000 Free Monthly SMS Quota Tracker */}
            <div className="p-5 rounded-2xl bg-[#14223A] border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Google Identity / Firebase Free SMS Quota</h4>
                    <p className="text-xs text-white/50">
                      Billing Cycle: <span className="text-white/80">{metrics?.smsQuota?.quotaResetCycle || 'Current Month (Resets 1st of month)'}</span>
                    </p>
                  </div>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  10,000 Free SMS Tier Active
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-black/20 border border-white/5">
                  <div className="text-xs text-white/50">Used So Far</div>
                  <div className="text-xl font-bold text-white mt-0.5">
                    {(metrics?.smsQuota?.usedCount ?? 18).toLocaleString()} SMS
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-0.5">Dispatched to real mobile users</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/20 border border-white/5">
                  <div className="text-xs text-white/50">Free Monthly Quota</div>
                  <div className="text-xl font-bold text-emerald-400 mt-0.5">
                    10,000 SMS
                  </div>
                  <div className="text-[10px] text-white/40 mt-0.5">Zero cost free monthly allowance</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/20 border border-white/5">
                  <div className="text-xs text-white/50">Remaining Free SMS</div>
                  <div className="text-xl font-bold text-sky-400 mt-0.5">
                    {(metrics?.smsQuota?.remainingQuota ?? (10000 - 18)).toLocaleString()} SMS
                  </div>
                  <div className="text-[10px] text-sky-300/70 mt-0.5">Safe buffer available</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/20 border border-white/5">
                  <div className="text-xs text-white/50">SMS Cost Billed</div>
                  <div className="text-xl font-bold text-emerald-400 mt-0.5">
                    ₹0.00 (Free)
                  </div>
                  <div className="text-[10px] text-white/40 mt-0.5">Overage rate if &gt;10k: ~₹1.25/SMS</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 1K - 10K SCALABILITY PLANNER */}
        {activeTab === 'calculator' && (
          <div className="p-6 rounded-2xl bg-[#14223A] border border-white/10 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">1,000 to 10,000 Users Capacity &amp; Revenue Planner</h3>
              <p className="text-xs text-white/50">
                Interactive forecasting model to simulate token consumption, Google Cloud burn, and profit margins.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sliders */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Simulated Active User Base:</span>
                    <span className="text-amber-400 font-mono">{calcUsersCount.toLocaleString()} Users</span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="10000"
                    step="500"
                    value={calcUsersCount}
                    onChange={(e) => setCalcUsersCount(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Avg. Daily Messages / User:</span>
                    <span className="text-amber-400 font-mono">{calcDailyMsgPerUser} messages</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="40"
                    step="2"
                    value={calcDailyMsgPerUser}
                    onChange={(e) => setCalcDailyMsgPerUser(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Voice Note Audio Ratio:</span>
                    <span className="text-amber-400 font-mono">{calcVoicePercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={calcVoicePercent}
                    onChange={(e) => setCalcVoicePercent(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>OttO Plus Conversion Rate:</span>
                    <span className="text-amber-400 font-mono">{calcPlusConversion}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    step="1"
                    value={calcPlusConversion}
                    onChange={(e) => setCalcPlusConversion(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Financial Projection */}
              <div className="p-5 rounded-xl bg-[#0E1726] border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">Projected Monthly Economics</h4>

                <div className="flex justify-between text-xs border-b border-white/5 pb-2">
                  <span className="text-white/60">Estimated Cloud/AI Burn:</span>
                  <span className="font-mono font-bold text-rose-400">₹{scalabilityPlan.monthlyBurnINR.toFixed(0)} / mo</span>
                </div>

                <div className="flex justify-between text-xs border-b border-white/5 pb-2">
                  <span className="text-white/60">Estimated Plus Subscribers:</span>
                  <span className="font-mono font-bold text-white">{scalabilityPlan.plusUsersCount} members</span>
                </div>

                <div className="flex justify-between text-xs border-b border-white/5 pb-2">
                  <span className="text-white/60">Gross Subscription Revenue:</span>
                  <span className="font-mono font-bold text-emerald-400">₹{scalabilityPlan.grossMonthlyRevenueINR.toLocaleString()} / mo</span>
                </div>

                <div className="flex justify-between text-sm font-bold pt-1">
                  <span>Net Estimated Margin:</span>
                  <span className={`font-mono ${scalabilityPlan.netProfitOrLossINR >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ₹{scalabilityPlan.netProfitOrLossINR.toLocaleString()} / mo
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* USER DETAILS INSPECTOR MODAL */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-lg rounded-2xl bg-[#14223A] border border-white/10 p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center">
                    {inspectUser.userName?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{inspectUser.userName}</h3>
                    <p className="text-[11px] text-white/50">{inspectUser.userEmail}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectUser(null)}
                  className="p-1 rounded-lg text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-white/50 text-[10px]">User UID</div>
                  <div className="font-mono text-white text-[11px] truncate">{inspectUser.userId}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-white/50 text-[10px]">Platform / Device</div>
                  <div className="font-bold text-amber-300">
                    {inspectUser.platform === 'android' ? '📱 Android App (Closed Tester)' : '🌐 Web Browser'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-white/50 text-[10px]">Registered On</div>
                  <div className="text-white font-medium">
                    {new Date(inspectUser.registeredAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-white/50 text-[10px]">Current Plan</div>
                  <div className="text-emerald-400 font-bold">{inspectUser.planName || 'Free Tier'}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-2 text-xs">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Interaction Statistics</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded-lg bg-black/20">
                    <div className="text-[10px] text-white/40">Messages</div>
                    <div className="text-sm font-bold text-white">{inspectUser.chatMessagesCount || 0}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/20">
                    <div className="text-[10px] text-white/40">Tokens</div>
                    <div className="text-sm font-bold text-amber-300">{Number(inspectUser.totalTokens || 0).toLocaleString()}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/20">
                    <div className="text-[10px] text-white/40">Cost Burn</div>
                    <div className="text-sm font-bold text-emerald-400">₹{Number(inspectUser.estimatedCostINR || 0).toFixed(2)}</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setInspectUser(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      {/* PLAN MANAGEMENT MODAL */}
      {planModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-md rounded-2xl bg-[#14223A] border border-white/10 p-6 space-y-4 shadow-2xl"
          >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">Manage Subscription Plan</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPlanModalUser(null)}
                  className="p-1 rounded-lg text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-white/70">
                Update tier for <strong className="text-white">{planModalUser.userName}</strong> ({planModalUser.userEmail}).
              </p>

              <div className="space-y-2 text-xs">
                {[
                  { id: 'free', label: 'Free Tier', sub: 'Standard daily message cap, 1 voice note trial' },
                  { id: 'monthly_249', label: 'Monthly Calm Pass (₹249/mo)', sub: 'Unlimited messages, 20 voice notes / month' },
                  { id: 'fortnight_149', label: 'Fortnight Pass (₹149/14d)', sub: '10 voice notes, priority response speed' },
                  { id: 'night_owl_49', label: 'Night Owl 24h Pass (₹49/day)', sub: '3 voice notes, late night priority' },
                ].map((tier) => (
                  <label
                    key={tier.id}
                    onClick={() => setSelectedPlanChoice(tier.id as any)}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                      selectedPlanChoice === tier.id
                        ? 'bg-amber-400/15 border-amber-400 text-white font-bold'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-white">{tier.label}</div>
                      <div className="text-[11px] text-white/50">{tier.sub}</div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPlanChoice === tier.id ? 'border-amber-400 bg-amber-400' : 'border-white/30'}`}>
                      {selectedPlanChoice === tier.id && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                    </div>
                  </label>
                ))}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPlanModalUser(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyUserPlan}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  Save Plan
                </button>
              </div>
            </div>
          </div>
        )}

      {/* RESTRICTION MANAGEMENT MODAL */}
      {restrictionModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-md rounded-2xl bg-[#14223A] border border-white/10 p-6 space-y-4 shadow-2xl"
          >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">Manage User Restriction</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRestrictionModalUser(null)}
                  className="p-1 rounded-lg text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <p className="text-xs text-white/70">
                  Configure activity permissions for <strong className="text-white">{restrictionModalUser.userName}</strong> ({restrictionModalUser.userEmail}).
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white">Select Access Level:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateUserStatus(restrictionModalUser.userId, 'active')}
                    className="p-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUpdateUserStatus(restrictionModalUser.userId, 'restricted', restrictionReason)}
                    className="p-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Restrict Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUpdateUserStatus(restrictionModalUser.userId, 'suspended', restrictionReason)}
                    className="p-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-bold flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <Ban className="w-4 h-4" />
                    <span>Suspend</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-white/60">Notice / Reason (shown to user):</label>
                <input
                  type="text"
                  value={restrictionReason}
                  onChange={(e) => setRestrictionReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0E1726] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setRestrictionModalUser(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-sm rounded-2xl bg-[#14223A] border border-rose-500/30 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-rose-400">
              <Trash2 className="w-5 h-5" />
              <h3 className="text-sm font-bold text-white">Delete User Record</h3>
            </div>
            <p className="text-xs text-white/70">
              Are you sure you want to delete <strong className="text-white">{deleteConfirmUser.userName}</strong> ({deleteConfirmUser.userEmail})? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmUser(null)}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={actionLoading}
                className="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
