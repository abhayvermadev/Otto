import { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './lib/firebase.ts';
import {
  getUserProfile,
  ensureUserProfile,
  getActiveSession,
  saveActiveSession,
  clearActiveSession,
  getCachedActiveProfile,
} from './lib/userService.ts';
import type { UserProfile } from './types/index.ts';
import { AuthScreen } from './components/AuthScreen.tsx';
import { ChatScreen } from './components/ChatScreen.tsx';
import { AdminDashboardScreen } from './components/AdminDashboardScreen.tsx';
import { OttoLogo } from './components/OttoLogo.tsx';
import { Loader2 } from 'lucide-react';
import { getApiBaseUrl, isCapacitorNative } from './services/apiConfig.ts';
import { setUserContext, addBreadcrumb } from './services/errorReportingService.ts';
import { ArticleReaderScreen } from './components/ArticleReaderScreen.tsx';
import { ARTICLES_MAP } from './data/articlesData.ts';
import { LegalPageScreen } from './components/LegalPageScreen.tsx';

function getLegalDocFromPath(pathname: string): 'terms' | 'privacy' | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/terms' || clean === '/terms-of-service' || clean === '/terms-of-use' || clean === '/terms.html') {
    return 'terms';
  }
  if (clean === '/privacy' || clean === '/privacy-policy' || clean === '/privacy.html') {
    return 'privacy';
  }
  return null;
}

const AUTHORIZED_ADMIN_EMAIL = 'abhayverma2951@gmail.com';

export default function App() {
  // 1. ALL HOOKS UNCONDITIONALLY AT THE TOP
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getCachedActiveProfile());
  const [authLoading, setAuthLoading] = useState(() => !getCachedActiveProfile());
  const [adminViewMode, setAdminViewMode] = useState<'admin' | 'chat'>('admin');
  const isSigningOutRef = useRef(false);

  const [activeLegalDoc, setActiveLegalDoc] = useState<'terms' | 'privacy' | null>(() => {
    if (typeof window === 'undefined') return null;
    return getLegalDocFromPath(window.location.pathname);
  });

  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const path = window.location.pathname.replace(/\/+$/, '');
    for (const [slug, item] of Object.entries(ARTICLES_MAP)) {
      if (path === item.path || path === `/${slug}` || path === `/guides/${slug}`) {
        return slug;
      }
    }
    return null;
  });

  // Telemetry heartbeat on mount
  useEffect(() => {
    try {
      const isAndroid = isCapacitorNative() || /android/i.test(navigator.userAgent);
      const isPwa = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
      const platform = isAndroid ? 'android' : isPwa ? 'pwa' : 'web';
      const hasLaunched = localStorage.getItem('otto_installed_flag');
      const isFirstLaunch = !hasLaunched;
      if (isFirstLaunch) {
        localStorage.setItem('otto_installed_flag', 'true');
      }
      fetch(`${getApiBaseUrl()}/api/telemetry/heartbeat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.uid || `guest_${platform}_${Date.now().toString(36)}`,
          userEmail: currentUser?.email,
          userName: currentUser?.firstName,
          platform,
          isFirstLaunch,
        }),
      }).catch(() => {});
    } catch {
      // non-blocking
    }
  }, []);

  // Firebase auth state subscription
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (isSigningOutRef.current) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      if (user) {
        try {
          let profile = await getUserProfile(user.uid);
          if (!profile) {
            const firstName = user.displayName?.split(' ')[0] || 'Friend';
            profile = await ensureUserProfile(user.uid, user.email || '', firstName);
          }
          saveActiveSession(user.uid);
          setUserContext(profile.uid, profile.email);
          addBreadcrumb(`Signed in as ${profile.firstName || profile.email}`, 'auth');
          setCurrentUser(profile);
          setAuthLoading(false);
          return;
        } catch (err) {
          console.error('Failed to load user profile on auth state change:', err);
        }
      }

      // Check if user is signed in with custom session in local vault
      const customUid = getActiveSession();
      if (customUid) {
        try {
          const profile = await getUserProfile(customUid);
          if (profile) {
            setCurrentUser(profile);
            setAuthLoading(false);
            return;
          }
        } catch (customErr) {
          console.error('Failed to restore custom session:', customErr);
        }
      }

      setCurrentUser(null);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Browser navigation history listener for articles & legal pages
  useEffect(() => {
    const handlePopState = () => {
      const legalDoc = getLegalDocFromPath(window.location.pathname);
      setActiveLegalDoc(legalDoc);

      const path = window.location.pathname.replace(/\/+$/, '');
      let foundSlug: string | null = null;
      for (const [slug, item] of Object.entries(ARTICLES_MAP)) {
        if (path === item.path || path === `/${slug}` || path === `/guides/${slug}`) {
          foundSlug = slug;
          break;
        }
      }
      setActiveArticleSlug(foundSlug);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 2. HANDLER FUNCTIONS
  const handleSignOut = async () => {
    isSigningOutRef.current = true;
    clearActiveSession();
    setCurrentUser(null);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Firebase sign out error:', err);
    } finally {
      setTimeout(() => {
        isSigningOutRef.current = false;
      }, 500);
    }
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    setCurrentUser(updated);
  };

  const handleOpenArticle = (slug: string) => {
    const article = ARTICLES_MAP[slug];
    if (article) {
      window.history.pushState({}, '', article.path);
      setActiveArticleSlug(slug);
    }
  };

  const handleNavigateHome = () => {
    window.history.pushState({}, '', '/');
    setActiveArticleSlug(null);
  };

  // 3. CONDITIONAL RENDERS AFTER ALL HOOKS
  if (authLoading) {
    const savedTheme = (typeof window !== 'undefined' && localStorage.getItem('otto_theme_mode')) || 'midnight_blue';
    const isDay = savedTheme === 'day_linen';
    const isPurple = savedTheme === 'twilight_purple';

    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center p-6 font-['Plus_Jakarta_Sans',sans-serif] transition-colors duration-300 ${
          isPurple
            ? 'bg-[#1D1426] text-[#F3EDF8]'
            : isDay
            ? 'bg-[#FAF8F5] text-[#2C2825]'
            : 'bg-gradient-to-b from-[#16243C] via-[#0F1A2C] to-[#09101C] text-[#EDF5FF]'
        }`}
      >
        <div className="mb-4">
          <OttoLogo
            theme={isPurple ? 'twilight_purple' : isDay ? 'day_linen' : 'midnight_blue'}
            size="md"
            showPresenceDot
          />
        </div>
        <div
          className={`flex items-center gap-2 text-xs ${
            isDay ? 'text-[#786F66]' : isPurple ? 'text-[#C6AADB]' : 'text-[#8EB1D6]'
          }`}
        >
          <Loader2
            className={`w-3.5 h-3.5 animate-spin ${
              isDay ? 'text-[#8C7355]' : isPurple ? 'text-[#C084FC]' : 'text-[#38BDF8]'
            }`}
          />
          <span>Opening Otto...</span>
        </div>
      </div>
    );
  }

  // Public legal pages (Terms of Service / Privacy Policy) without requiring login
  if (activeLegalDoc) {
    return (
      <LegalPageScreen
        docType={activeLegalDoc}
        onSwitchDoc={(nextDoc) => {
          window.history.pushState({}, '', nextDoc === 'terms' ? '/terms' : '/privacy');
          setActiveLegalDoc(nextDoc);
        }}
        onNavigateHome={() => {
          window.history.pushState({}, '', '/');
          setActiveLegalDoc(null);
        }}
      />
    );
  }

  // If visitor is viewing a public guide/article, render it without requiring login
  if (activeArticleSlug && ARTICLES_MAP[activeArticleSlug]) {
    return (
      <ArticleReaderScreen
        article={ARTICLES_MAP[activeArticleSlug]}
        onNavigateHome={handleNavigateHome}
        onOpenArticle={handleOpenArticle}
        onOpenAuth={() => {
          window.history.pushState({}, '', '/');
          setActiveArticleSlug(null);
        }}
        isLoggedIn={Boolean(currentUser)}
      />
    );
  }

  if (!currentUser) {
    return <AuthScreen onAuthSuccess={(profile) => setCurrentUser(profile)} />;
  }

  // Super administrator routing with seamless switch between Admin Console and Otto Chat
  if (currentUser.email?.toLowerCase().trim() === AUTHORIZED_ADMIN_EMAIL) {
    if (adminViewMode === 'admin') {
      return (
        <AdminDashboardScreen
          adminProfile={currentUser}
          onSignOut={handleSignOut}
          onSwitchToChat={() => setAdminViewMode('chat')}
        />
      );
    }

    return (
      <div className="relative">
        <div className="fixed top-3 right-4 z-50">
          <button
            type="button"
            onClick={() => setAdminViewMode('admin')}
            className="px-3 py-1.5 rounded-full bg-amber-400 text-amber-950 font-bold text-xs shadow-xl border border-amber-300 flex items-center gap-1.5 hover:bg-amber-300 transition-transform active:scale-95 cursor-pointer"
          >
            <span>Admin Console</span>
          </button>
        </div>
        <ChatScreen
          userProfile={currentUser}
          onSignOut={handleSignOut}
          onUpdateProfile={handleUpdateProfile}
        />
      </div>
    );
  }

  return (
    <ChatScreen
      userProfile={currentUser}
      onSignOut={handleSignOut}
      onUpdateProfile={handleUpdateProfile}
    />
  );
}
