import React, { useState, useEffect } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase.ts';
import { signInWithGoogleUniversal } from '../services/socialAuth.ts';
import {
  ensureUserProfile,
  signUpWithEmailFallback,
  signInWithEmailFallback,
  requestSmsOtp,
  verifySmsOtpCode,
  saveActiveSession,
  normalizeIndianPhoneNumber,
} from '../lib/userService.ts';
import { getApiBaseUrl, isCapacitorNative } from '../services/apiConfig.ts';
import type { UserProfile } from '../types/index.ts';
import { OttoLogo, LogoTheme } from './OttoLogo.tsx';
import { TermsModal } from './TermsModal.tsx';
import { PrivacyModal } from './PrivacyModal.tsx';
import { AboutModal } from './AboutModal.tsx';
import { ArrowRight, Loader2, AlertCircle, Mail, Phone, CheckCircle2, Sun, Moon, Sparkles, ShieldAlert, Key, Clock, Smartphone } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (userProfile: UserProfile) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  // Midnight Blue is the default color theme for the app starting screen
  const [theme, setTheme] = useState<LogoTheme>(() => {
    const saved = typeof window !== 'undefined' ? (localStorage.getItem('otto_theme_mode') as LogoTheme | null) : null;
    if (saved && ['midnight_blue', 'twilight_purple', 'day_linen'].includes(saved)) {
      return saved;
    }
    return 'midnight_blue';
  });

  const handleSelectTheme = (newTheme: LogoTheme) => {
    setTheme(newTheme);
    localStorage.setItem('otto_theme_mode', newTheme);
    localStorage.setItem('otto_night_mode', String(newTheme !== 'day_linen'));
  };

  const isMidnight = theme === 'midnight_blue';
  const isPurple = theme === 'twilight_purple';
  const isDay = theme === 'day_linen';

  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [isSignUp, setIsSignUp] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phone OTP state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [smsDeliveryStatus, setSmsDeliveryStatus] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState<number>(0);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);

  // 15-second countdown timer for OTP resend cooldown
  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setInterval(() => {
      setResendCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCountdown]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPasswordField, setShowNewPasswordField] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccessMessage(null);

    const targetEmail = (resetEmail || email).trim();
    if (!targetEmail) {
      setResetError('Please enter your email address to receive the password reset link.');
      return;
    }

    setResetLoading(true);

    // If a new password is provided, reset it directly via server store
    if (newPassword.trim()) {
      if (newPassword.length < 6) {
        setResetError('Password should be at least 6 characters.');
        setResetLoading(false);
        return;
      }
      try {
        const res = await fetch(`${getApiBaseUrl()}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail, newPassword }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to update password');
        }
        setResetSuccessMessage(data.message || 'Your password has been successfully reset! You can now sign in.');
        setPassword(newPassword);
        setNewPassword('');
        setResetLoading(false);
        return;
      } catch (directErr: any) {
        console.warn('Direct reset error:', directErr);
      }
    }

    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setResetSuccessMessage(`Password reset link sent to ${targetEmail}. Please check your inbox (and spam folder) to set a new password.`);
    } catch (err: any) {
      console.warn('Password reset error:', err);
      // Check if user is registered in the account vault
      try {
        const checkRes = await fetch(`${getApiBaseUrl()}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail }),
        });
        if (checkRes.ok) {
          setShowNewPasswordField(true);
          setResetError('Account found in Otto vault. Please enter your new password below to reset immediately.');
          setResetLoading(false);
          return;
        }
      } catch {
        // continue
      }

      if (err.code === 'auth/user-not-found') {
        setShowNewPasswordField(true);
        setResetError('No active Firebase account found for this email. Enter a new password below to set your credentials directly.');
      } else if (err.code === 'auth/invalid-email') {
        setResetError('Please enter a valid email address.');
      } else if (err.code === 'auth/too-many-requests') {
        setResetError('Too many password reset requests. Please wait a few moments and try again.');
      } else {
        setResetError(err.message || 'Unable to send password reset email. Please try again.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setUnauthorizedDomain(null);
    setLoading(true);
    try {
      const user = await signInWithGoogleUniversal();
      const extractedFirstName = user.displayName?.split(' ')[0] || 'Friend';
      const profile = await ensureUserProfile(
        user.uid,
        user.email || '',
        extractedFirstName
      );
      saveActiveSession(user.uid);
      onAuthSuccess(profile);
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      if (
        err.message?.includes('missing initial state') ||
        err.message?.includes('storage-partitioned') ||
        err.code === 'auth/popup-blocked'
      ) {
        setError('Android WebView restricts web popup sign-in. Please use "Email & Password" or "Mobile OTP" below to sign in directly!');
      } else if (err.code === 'auth/popup-closed-by-user' || err.message?.includes('cancelled') || err.message?.includes('Sign-in cancelled')) {
        setError('Sign-in cancelled.');
      } else if (err.code === 'auth/unauthorized-domain' || err.message?.includes('unauthorized-domain')) {
        const domain = typeof window !== 'undefined' ? window.location.hostname : 'meetotto.in';
        setUnauthorizedDomain(domain);
        setError(`Domain "${domain}" needs to be authorized in Firebase Console. Please use Email & Password or Mobile OTP below.`);
      } else {
        setError(err.message || 'Failed to sign in with Google. Please use Email & Password below.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!firstName.trim()) {
          setError('Please enter your first name.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password should be at least 6 characters.');
          setLoading(false);
          return;
        }

        try {
          // Attempt Firebase Auth sign up first
          const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
          await updateProfile(cred.user, { displayName: firstName.trim() });
          const profile = await ensureUserProfile(
            cred.user.uid,
            cred.user.email || email.trim(),
            firstName.trim()
          );
          saveActiveSession(cred.user.uid);

          // Asynchronously register account in server store for resilient future logins
          const currentPlatform = isCapacitorNative() ? 'android' : 'web';
          fetch(`${getApiBaseUrl()}/api/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName: firstName.trim(),
              email: email.trim().toLowerCase(),
              password,
              platform: currentPlatform,
            }),
          }).catch(() => {});

          onAuthSuccess(profile);
          return;
        } catch (firebaseErr: any) {
          // If Firebase Auth provider is restricted or fails, use robust server/local account store
          console.warn('Firebase Email provider rejected, falling back to secure account vault:', firebaseErr);
          const profile = await signUpWithEmailFallback(firstName, email, password);
          onAuthSuccess(profile);
          return;
        }
      } else {
        try {
          // Attempt Firebase Auth sign in first
          const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
          const fallbackName = cred.user.displayName?.split(' ')[0] || 'Friend';
          const profile = await ensureUserProfile(
            cred.user.uid,
            cred.user.email || email.trim(),
            fallbackName
          );
          saveActiveSession(cred.user.uid);
          onAuthSuccess(profile);
          return;
        } catch (firebaseErr: any) {
          // Attempt fallback account verification
          console.warn('Firebase sign-in rejected, attempting secure account vault:', firebaseErr);
          const profile = await signInWithEmailFallback(email, password);
          onAuthSuccess(profile);
          return;
        }
      }
    } catch (err: any) {
      console.error('Email Auth Error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Incorrect email or password. Please try again.');
      } else if (err.code === 'auth/email-already-in-use' || err.message?.includes('already exists')) {
        setError('An account with this email already exists. Try signing in.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError(err.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError(null);
    setSmsDeliveryStatus(null);
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter your 10-digit mobile number (e.g. 98765 43210)');
      return;
    }

    const isResend = otpSent;
    setLoading(true);
    setOtpCode('');
    const formattedNumber = normalizeIndianPhoneNumber(digits);
    const prettyPhone = `+91 ${digits.slice(-10, -5)} ${digits.slice(-5)}`;

    try {
      let firebaseDispatched = false;
      let firebaseError: any = null;

      // 1. Primary: Dispatch real carrier SMS via Firebase Phone Auth
      if (typeof window !== 'undefined' && auth) {
        try {
          if ((window as any).recaptchaVerifier) {
            try {
              (window as any).recaptchaVerifier.clear();
            } catch {
              // ignore cleanup errors
            }
            (window as any).recaptchaVerifier = null;
          }
          const container = document.getElementById('recaptcha-container');
          if (container) {
            container.innerHTML = '';
          }

          const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            size: 'invisible',
            callback: () => {},
            'expired-callback': () => {},
          });
          (window as any).recaptchaVerifier = verifier;

          const conf = await signInWithPhoneNumber(auth, formattedNumber, verifier);
          setConfirmationResult(conf);
          firebaseDispatched = true;

          fetch(`${getApiBaseUrl()}/api/telemetry/record-sms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: formattedNumber }),
          }).catch(() => {});
        } catch (fbErr: any) {
          console.warn('[Firebase Phone Auth] Carrier dispatch error:', fbErr);
          firebaseError = fbErr;
          if (fbErr.code === 'auth/invalid-phone-number') {
            throw new Error('Invalid mobile number format. Please check your 10-digit number.');
          } else if (fbErr.code === 'auth/too-many-requests' || fbErr.code === 'auth/quota-exceeded') {
            throw new Error('Too many OTP attempts. Please wait a minute before retrying.');
          }
        }
      }

      if (firebaseDispatched) {
        setOtpSent(true);
        setResendCountdown(15);
        setSmsDeliveryStatus(
          isResend
            ? `New SMS OTP sent to ${prettyPhone}. Please enter the 6-digit code from your messages.`
            : `SMS OTP sent to ${prettyPhone}. Please enter the 6-digit code from your messages.`
        );
        return;
      }

      // 2. Fallback ONLY if Firebase Phone Auth didn't dispatch: try configured server SMS gateway
      const res = await requestSmsOtp(formattedNumber);
      if (!res.smsDispatched) {
        throw new Error(
          firebaseError?.message ||
            'Unable to send SMS OTP right now. Please try again in a moment or sign in with Google / Email.'
        );
      }

      setConfirmationResult(null);
      setOtpSent(true);
      setResendCountdown(15);
      setSmsDeliveryStatus(
        isResend
          ? `New SMS OTP sent to ${prettyPhone}. Arrives in a few seconds.`
          : `SMS OTP sent to ${prettyPhone}. Arrives in a few seconds.`
      );
    } catch (serverErr: any) {
      console.error('SMS OTP Error:', serverErr);
      setError(serverErr.message || 'Failed to send verification code. Please check your number.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      handleSendOtp();
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const code = otpCode.trim();
      if (!/^\d{6}$/.test(code)) {
        setError('Please enter the 6-digit verification code sent via SMS.');
        setLoading(false);
        return;
      }

      const formattedNumber = normalizeIndianPhoneNumber(phoneNumber);
      const displayName = firstName.trim() || 'Friend';

      // 1. Primary verification: confirm the SMS code against Firebase Phone Auth
      if (confirmationResult) {
        const userCred = await confirmationResult.confirm(code);
        const user = userCred.user;
        const profile = await ensureUserProfile(
          user.uid,
          user.phoneNumber || formattedNumber,
          displayName
        );
        saveActiveSession(user.uid);
        onAuthSuccess(profile);
        return;
      }

      // 2. Server SMS gateway verification (only when server SMS provider dispatched the OTP)
      const profile = await verifySmsOtpCode(
        formattedNumber,
        code,
        displayName
      );
      saveActiveSession(profile.uid);
      onAuthSuccess(profile);
    } catch (err: any) {
      console.error('Phone OTP Verification Error:', err);
      if (
        err.code === 'auth/invalid-verification-code' ||
        err.message?.includes('Incorrect') ||
        err.message?.includes('invalid')
      ) {
        setError('Incorrect verification code. Please enter the 6-digit code received via SMS on your mobile.');
      } else if (err.code === 'auth/code-expired' || err.message?.includes('expired')) {
        setError('Verification code has expired. Please request a new code.');
      } else {
        setError(err.message || 'Failed to verify phone code.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 pt-[calc(var(--safe-top,0px)+1rem)] pb-[max(1rem,env(safe-area-inset-bottom))] font-['Plus_Jakarta_Sans',sans-serif] transition-colors duration-300 relative ${
        isPurple
          ? 'bg-gradient-to-b from-[#22172C] via-[#191021] to-[#0F0814] text-[#F3EDF8]'
          : isDay
          ? 'bg-[#FBF9F5] text-[#2C2825]'
          : 'bg-gradient-to-b from-[#142137] via-[#0E1727] to-[#080E18] text-[#EDF5FF]'
      }`}
    >
      {/* Top Bar Theme Switcher: allows user to switch between Midnight, Twilight, and Day Linen */}
      <div className="w-full max-w-md flex items-center justify-end mb-3">
        <div
          className={`inline-flex items-center gap-1 p-1 rounded-full border text-[11px] font-medium backdrop-blur-md transition-colors ${
            isDay
              ? 'bg-white/80 border-[#E5DFD5] text-[#6B5F52]'
              : isPurple
              ? 'bg-[#2B1B38]/80 border-white/10 text-[#D8B4FE]'
              : 'bg-[#15233D]/80 border-white/10 text-[#93C5FD]'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelectTheme('midnight_blue')}
            className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1.2 ${
              isMidnight
                ? 'bg-[#38BDF8] text-[#081528] font-semibold shadow-xs'
                : 'hover:text-white opacity-80 hover:opacity-100'
            }`}
            title="Midnight Blue (Default)"
          >
            <Moon className="w-3 h-3" />
            <span>Midnight</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectTheme('twilight_purple')}
            className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1.2 ${
              isPurple
                ? 'bg-[#C084FC] text-[#1E1029] font-semibold shadow-xs'
                : 'hover:text-white opacity-80 hover:opacity-100'
            }`}
            title="Twilight Purple"
          >
            <Sparkles className="w-3 h-3" />
            <span>Twilight</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectTheme('day_linen')}
            className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1.2 ${
              isDay
                ? 'bg-[#2E2822] text-[#FAF8F5] font-semibold shadow-xs'
                : 'hover:text-white opacity-80 hover:opacity-100'
            }`}
            title="Day Linen"
          >
            <Sun className="w-3 h-3" />
            <span>Day</span>
          </button>
        </div>
      </div>

      {/* Container Card */}
      <div
        className={`w-full max-w-md rounded-2xl p-6 sm:p-9 transition-colors shadow-xl ${
          isPurple
            ? 'bg-[#1D1327]/90 border border-[#3C274E] shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-md'
            : isDay
            ? 'bg-white border border-[#E9E4DC] shadow-[0_4px_24px_rgba(0,0,0,0.03)]'
            : 'bg-[#131F33]/90 border border-[#233758] shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-md'
        }`}
      >
        {/* Brand Mark */}
        <div className="flex flex-col items-center text-center mb-6">
          <OttoLogo theme={theme} size="lg" showPresenceDot />
        </div>

        {error && (
          <div
            className={`mb-5 p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              isDay
                ? 'bg-[#FDF2F0] border-[#F5C6CB] text-[#9A2C22]'
                : 'bg-rose-950/60 border-rose-800/60 text-rose-200'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p>{error}</p>
              {unauthorizedDomain && (
                <div className="mt-2.5 p-2.5 rounded-lg bg-black/25 border border-white/10 text-[11px] leading-relaxed">
                  <p className="font-semibold mb-1 flex items-center gap-1 text-amber-300">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    To enable Google Login on {unauthorizedDomain} (takes 1 minute):
                  </p>
                  <ol className="list-decimal pl-4 space-y-0.5 opacity-90">
                    <li>Open <strong>Firebase Console</strong> → <strong>Authentication</strong> → <strong>Settings</strong></li>
                    <li>Scroll down to <strong>Authorized domains</strong> → click <strong>Add domain</strong></li>
                    <li>Type <strong>{unauthorizedDomain}</strong> and click <strong>Add</strong></li>
                  </ol>
                  <p className="mt-1.5 text-emerald-300 font-medium">
                    ✓ You can sign in right now with <strong>Email &amp; Password</strong> below!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Primary 1-Tap Option: Google Sign-In */}
        <button
          type="button"
          id="google-signin-btn"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border text-sm font-medium transition-all shadow-xs cursor-pointer disabled:opacity-50 ${
            isDay
              ? 'border-[#DCD5CB] bg-white hover:bg-[#F9F7F3] active:bg-[#F0EBE1] text-[#2C2825]'
              : isPurple
              ? 'border-[#442B57] bg-[#2A1B38] hover:bg-[#342245] active:bg-[#20142B] text-[#F3EDF8]'
              : 'border-[#293E63] bg-[#1A2942] hover:bg-[#223555] active:bg-[#142033] text-[#EDF5FF]'
          }`}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative my-5 flex items-center justify-center">
          <div
            className={`border-t w-full ${
              isDay ? 'border-[#E8E3DA]' : isPurple ? 'border-[#38234B]' : 'border-[#223657]'
            }`}
          />
          <span
            className={`px-3 text-[11px] font-medium uppercase tracking-wider absolute ${
              isDay
                ? 'bg-white text-[#9E958A]'
                : isPurple
                ? 'bg-[#1D1327] text-[#9D84B0]'
                : 'bg-[#131F33] text-[#7A93B8]'
            }`}
          >
            or sign in with
          </span>
        </div>

        {/* Method Selector Tabs: Email / Mobile */}
        <div
          className={`flex rounded-xl p-1 mb-4 border ${
            isDay
              ? 'bg-[#F5EFE6]/70 border-[#E9E2D5]'
              : isPurple
              ? 'bg-[#140C1B] border-[#38234B]'
              : 'bg-[#0B1322] border-[#1E2E48]'
          }`}
        >
          <button
            type="button"
            id="tab-auth-email"
            onClick={() => {
              setAuthMethod('email');
              setError(null);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              authMethod === 'email'
                ? isDay
                  ? 'bg-white text-[#2C2825] shadow-xs'
                  : isPurple
                  ? 'bg-[#311F42] text-white shadow-xs'
                  : 'bg-[#1E2F4C] text-white shadow-xs'
                : isDay
                ? 'text-[#7D7366] hover:text-[#2C2825]'
                : 'text-[#7A93B8] hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email &amp; Password</span>
          </button>
          <button
            type="button"
            id="tab-auth-phone"
            onClick={() => {
              setAuthMethod('phone');
              setError(null);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              authMethod === 'phone'
                ? isDay
                  ? 'bg-white text-[#2C2825] shadow-xs'
                  : isPurple
                  ? 'bg-[#311F42] text-white shadow-xs'
                  : 'bg-[#1E2F4C] text-white shadow-xs'
                : isDay
                ? 'text-[#7D7366] hover:text-[#2C2825]'
                : 'text-[#7A93B8] hover:text-white'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Mobile OTP</span>
          </button>
        </div>

        {/* Tab 1: Email / Password Form or Forgot Password Form */}
        {authMethod === 'email' && isForgotPassword ? (
          <form onSubmit={handleSendPasswordReset} className="space-y-3">
            <div className="text-center pb-1">
              <h3 className={`text-sm font-bold ${isDay ? 'text-[#2C241D]' : 'text-white'}`}>
                Reset your password
              </h3>
              <p className={`text-xs mt-0.5 ${isDay ? 'text-[#7A6E60]' : 'text-white/60'}`}>
                Enter your registered email and we&apos;ll send you a password reset link.
              </p>
            </div>

            {resetSuccessMessage && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  isDay
                    ? 'bg-[#EBF6ED] border-[#C3E6CB] text-[#1E5627]'
                    : 'bg-emerald-950/60 border-emerald-800/60 text-emerald-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">{resetSuccessMessage}</div>
              </div>
            )}

            {resetError && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  isDay
                    ? 'bg-[#FDF2F2] border-[#F8B4B4] text-[#9B1C1C]'
                    : 'bg-rose-950/60 border-rose-800/60 text-rose-200'
                }`}
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">{resetError}</div>
              </div>
            )}

            {!resetSuccessMessage && (
              <>
                <div>
                  <label
                    className={`block text-xs font-medium mb-1 ${
                      isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                    }`}
                  >
                    Registered Email
                  </label>
                  <input
                    id="reset-email-input"
                    type="email"
                    placeholder="you@example.com"
                    value={resetEmail || email}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      setEmail(e.target.value);
                    }}
                    required
                    className={`w-full px-3 py-2 rounded-xl border text-sm transition-all focus:outline-none ${
                      isDay
                        ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] placeholder-[#A69E93] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                        : isPurple
                        ? 'border-[#3C274E] bg-[#120A18] text-white placeholder-[#7C6291] focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                        : 'border-[#233758] bg-[#0A111E] text-white placeholder-[#5C7194] focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                    }`}
                  />
                </div>

                {showNewPasswordField ? (
                  <div>
                    <label
                      className={`block text-xs font-medium mb-1 ${
                        isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                      }`}
                    >
                      New Password (min. 6 characters)
                    </label>
                    <input
                      id="reset-new-password-input"
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className={`w-full px-3 py-2 rounded-xl border text-sm transition-all focus:outline-none ${
                        isDay
                          ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] placeholder-[#A69E93] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                          : isPurple
                          ? 'border-[#3C274E] bg-[#120A18] text-white placeholder-[#7C6291] focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                          : 'border-[#233758] bg-[#0A111E] text-white placeholder-[#5C7194] focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                      }`}
                    />
                  </div>
                ) : (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setShowNewPasswordField(true)}
                      className={`text-[11px] underline cursor-pointer hover:opacity-80 ${
                        isDay ? 'text-[#8C7355]' : isPurple ? 'text-[#C084FC]' : 'text-[#38BDF8]'
                      }`}
                    >
                      Or set new password directly
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  id="send-reset-email-btn"
                  disabled={resetLoading}
                  className={`w-full mt-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                    isDay
                      ? 'bg-[#3B342C] hover:bg-[#28231D] text-white'
                      : isPurple
                      ? 'bg-[#C084FC] hover:bg-[#A855F7] text-[#1D0E29]'
                      : 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#081528]'
                  }`}
                >
                  {resetLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>{newPassword ? 'Update & Reset Password' : 'Send Reset Link'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </>
            )}

            <div className="pt-2 text-center text-xs">
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setResetSuccessMessage(null);
                  setResetError(null);
                  setError(null);
                }}
                className={`font-semibold hover:underline cursor-pointer ${
                  isDay ? 'text-[#4A3F33]' : isPurple ? 'text-[#C084FC]' : 'text-[#38BDF8]'
                }`}
              >
                &larr; Back to Sign In
              </button>
            </div>
          </form>
        ) : authMethod === 'email' ? (
          <form onSubmit={handleEmailAuth} className="space-y-3">
            {isSignUp && (
              <div>
                <label
                  className={`block text-xs font-medium mb-1 ${
                    isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                  }`}
                >
                  First name
                </label>
                <input
                  id="first-name-input"
                  type="text"
                  placeholder="What should Otto call you?"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required={isSignUp}
                  className={`w-full px-3 py-2 rounded-xl border text-sm transition-all focus:outline-none ${
                    isDay
                      ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] placeholder-[#A69E93] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                      : isPurple
                      ? 'border-[#3C274E] bg-[#120A18] text-white placeholder-[#7C6291] focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                      : 'border-[#233758] bg-[#0A111E] text-white placeholder-[#5C7194] focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                  }`}
                />
              </div>
            )}

            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                }`}
              >
                Email
              </label>
              <input
                id="email-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`w-full px-3 py-2 rounded-xl border text-sm transition-all focus:outline-none ${
                  isDay
                    ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] placeholder-[#A69E93] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                    : isPurple
                    ? 'border-[#3C274E] bg-[#120A18] text-white placeholder-[#7C6291] focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                    : 'border-[#233758] bg-[#0A111E] text-white placeholder-[#5C7194] focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                }`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  className={`block text-xs font-medium ${
                    isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                  }`}
                >
                  Password
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setResetEmail(email);
                      setError(null);
                      setResetError(null);
                      setResetSuccessMessage(null);
                    }}
                    className={`text-xs font-medium hover:underline cursor-pointer ${
                      isDay ? 'text-[#7A6E60]' : isPurple ? 'text-[#C6AADB]' : 'text-[#8EB1D6]'
                    }`}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="password-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`w-full px-3 py-2 rounded-xl border text-sm transition-all focus:outline-none ${
                  isDay
                    ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] placeholder-[#A69E93] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                    : isPurple
                    ? 'border-[#3C274E] bg-[#120A18] text-white placeholder-[#7C6291] focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                    : 'border-[#233758] bg-[#0A111E] text-white placeholder-[#5C7194] focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                }`}
              />
            </div>

            <button
              type="submit"
              id="submit-auth-btn"
              disabled={loading}
              className={`w-full mt-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                isDay
                  ? 'bg-[#3B342C] hover:bg-[#28231D] text-white'
                  : isPurple
                  ? 'bg-[#C084FC] hover:bg-[#A855F7] active:bg-[#9333EA] text-[#1D0E29]'
                  : 'bg-[#38BDF8] hover:bg-[#0EA5E9] active:bg-[#0284C7] text-[#081528] shadow-[0_2px_12px_rgba(56,189,248,0.25)]'
              }`}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{isSignUp ? 'Create your space' : 'Enter Otto'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Toggle between Sign In / Sign Up */}
            <div
              className={`pt-2 text-center text-xs ${
                isDay ? 'text-[#786F66]' : isPurple ? 'text-[#BAA3CF]' : 'text-[#8EB1D6]'
              }`}
            >
              {isSignUp ? (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    id="toggle-to-signin-btn"
                    onClick={() => {
                      setIsSignUp(false);
                      setError(null);
                    }}
                    className={`font-semibold hover:underline cursor-pointer ${
                      isDay ? 'text-[#4A3F33]' : isPurple ? 'text-[#C084FC]' : 'text-[#38BDF8]'
                    }`}
                  >
                    Sign in
                  </button>
                </p>
              ) : (
                <p>
                  First time with Otto?{' '}
                  <button
                    type="button"
                    id="toggle-to-signup-btn"
                    onClick={() => {
                      setIsSignUp(true);
                      setError(null);
                    }}
                    className={`font-semibold hover:underline cursor-pointer ${
                      isDay ? 'text-[#4A3F33]' : isPurple ? 'text-[#C084FC]' : 'text-[#38BDF8]'
                    }`}
                  >
                    Sign up with name &amp; password
                  </button>
                </p>
              )}
            </div>
          </form>
        ) : null}

        {/* Tab 2: Mobile Number & OTP Form */}
        {authMethod === 'phone' && (
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                }`}
              >
                Your first name (optional)
              </label>
              <input
                id="phone-first-name-input"
                type="text"
                placeholder="What should Otto call you?"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-sm transition-all focus:outline-none ${
                  isDay
                    ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] placeholder-[#A69E93] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                    : isPurple
                    ? 'border-[#3C274E] bg-[#120A18] text-white placeholder-[#7C6291] focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                    : 'border-[#233758] bg-[#0A111E] text-white placeholder-[#5C7194] focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                }`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  className={`block text-xs font-medium ${
                    isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                  }`}
                >
                  Mobile number
                </label>
                <span className="text-[11px] text-neutral-400">
                  {phoneNumber.length === 10 ? (
                    <span className="text-emerald-400 font-medium">✓ 10 digits entered</span>
                  ) : (
                    <span>10 digits (India)</span>
                  )}
                </span>
              </div>
              <div className="flex gap-2">
                <div
                  className={`flex-1 flex rounded-xl border overflow-hidden transition-all focus-within:ring-2 ${
                    isDay
                      ? 'border-[#DCD5CB] bg-[#FDFBF7] focus-within:border-[#8C7355] focus-within:ring-[#8C7355]/30'
                      : isPurple
                      ? 'border-[#3C274E] bg-[#120A18] focus-within:border-[#C084FC] focus-within:ring-[#C084FC]/30'
                      : 'border-[#233758] bg-[#0A111E] focus-within:border-[#38BDF8] focus-within:ring-[#38BDF8]/30'
                  }`}
                >
                  {/* Default +91 Country Code Badge */}
                  <div
                    className={`flex items-center gap-1.5 px-3 border-r select-none shrink-0 ${
                      isDay
                        ? 'bg-[#F2ECE1] border-[#DCD5CB] text-[#3E352B]'
                        : isPurple
                        ? 'bg-[#1E1129] border-[#3C274E] text-[#E4D4F3]'
                        : 'bg-[#101B2E] border-[#233758] text-[#BAE6FD]'
                    }`}
                    title="Default Country Code: India (+91)"
                  >
                    <span className="text-sm leading-none" role="img" aria-label="India flag">🇮🇳</span>
                    <span className="text-xs font-bold tracking-tight">+91</span>
                  </div>

                  <input
                    id="phone-number-input"
                    type="tel"
                    inputMode="numeric"
                    placeholder="90575 82951"
                    maxLength={16}
                    value={phoneNumber}
                    onChange={(e) => {
                      let val = e.target.value;
                      let digits = val.replace(/\D/g, '');
                      // If user typed or pasted 91 followed by 10 digits (12 total), extract last 10
                      if (digits.length === 12 && digits.startsWith('91')) {
                        digits = digits.slice(2);
                      }
                      // If user entered 11 digits starting with 0, extract last 10
                      if (digits.length === 11 && digits.startsWith('0')) {
                        digits = digits.slice(1);
                      }
                      // If user pasted something with extra digits, take the 10 mobile digits
                      if (digits.length > 10) {
                        digits = digits.slice(-10);
                      }
                      setPhoneNumber(digits);
                    }}
                    required
                    className={`w-full px-3 py-2 bg-transparent text-sm focus:outline-none ${
                      isDay
                        ? 'text-[#1F1B18] placeholder-[#A69E93]'
                        : isPurple
                        ? 'text-white placeholder-[#7C6291]'
                        : 'text-white placeholder-[#5C7194]'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  id="send-otp-btn"
                  disabled={loading || (otpSent && resendCountdown > 0)}
                  onClick={handleSendOtp}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    isDay
                      ? 'bg-[#EFE9DF] hover:bg-[#E4DCD0] text-[#3E352B]'
                      : isPurple
                      ? 'bg-[#3A224E] hover:bg-[#492B63] text-[#F3EDF8]'
                      : 'bg-[#1C2C47] hover:bg-[#253A5E] text-[#BAE6FD]'
                  }`}
                >
                  {loading
                    ? 'Sending...'
                    : !otpSent
                    ? 'Send OTP'
                    : resendCountdown > 0
                    ? `Resend in ${resendCountdown}s`
                    : 'Resend OTP'}
                </button>
              </div>
              <p className="text-[11px] text-neutral-400 mt-1 pl-1">
                Enter your 10-digit mobile number without country code. Code arrives via SMS.
              </p>
            </div>

            {/* Invisible reCAPTCHA container for Firebase Phone Auth */}
            <div id="recaptcha-container" className="empty:hidden my-1 flex justify-center"></div>

            {otpSent && (
              <div className="space-y-2 pt-1">
                {/* Real SMS dispatch notice */}
                <div
                  className={`p-2.5 rounded-xl border text-xs flex flex-col gap-1.5 ${
                    isDay
                      ? 'bg-[#EBF6ED] border-[#C3E6CB] text-[#1E5627]'
                      : 'bg-emerald-950/60 border-emerald-800/60 text-emerald-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{smsDeliveryStatus || 'SMS verification code dispatched!'}</span>
                  </div>
                  <p className="text-[11px] opacity-85 pl-5">
                    Check your phone SMS inbox. Enter the 6-digit verification code received on your mobile.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      className={`block text-xs font-medium ${
                        isDay ? 'text-[#5E554B]' : isPurple ? 'text-[#C6AADB]' : 'text-[#94B4D8]'
                      }`}
                    >
                      Enter 6-digit OTP code
                    </label>
                    {resendCountdown > 0 ? (
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Resend in {resendCountdown}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={loading}
                        className={`text-[11px] font-semibold underline cursor-pointer ${
                          isDay
                            ? 'text-[#8C7355] hover:text-[#5F4E3A]'
                            : isPurple
                            ? 'text-[#C084FC] hover:text-[#E9D5FF]'
                            : 'text-[#38BDF8] hover:text-[#7DD3FC]'
                        }`}
                      >
                        Resend code now
                      </button>
                    )}
                  </div>
                  <input
                    id="otp-code-input"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="••••••"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    className={`w-full text-center tracking-widest font-mono px-3 py-2 rounded-xl border text-base font-bold focus:outline-none transition-all ${
                      isDay
                        ? 'border-[#DCD5CB] bg-[#FDFBF7] text-[#1F1B18] focus:border-[#8C7355] focus:ring-2 focus:ring-[#8C7355]/30'
                        : isPurple
                        ? 'border-[#3C274E] bg-[#120A18] text-white focus:border-[#C084FC] focus:ring-2 focus:ring-[#C084FC]/30'
                        : 'border-[#233758] bg-[#0A111E] text-white focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  id="verify-otp-btn"
                  disabled={loading}
                  className={`w-full mt-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                    isDay
                      ? 'bg-[#3B342C] hover:bg-[#28231D] text-white'
                      : isPurple
                      ? 'bg-[#C084FC] hover:bg-[#A855F7] active:bg-[#9333EA] text-[#1D0E29]'
                      : 'bg-[#38BDF8] hover:bg-[#0EA5E9] active:bg-[#0284C7] text-[#081528] shadow-[0_2px_12px_rgba(56,189,248,0.25)]'
                  }`}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Verify &amp; Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      <div
        className={`mt-4 text-center text-xs space-y-1 ${
          isDay ? 'text-[#A1988D]' : isPurple ? 'text-[#987FAD]' : 'text-[#6C86A8]'
        }`}
      >
        <div>
          <span>By continuing, you agree to OttO&apos;s </span>
          <button
            type="button"
            onClick={() => setShowTerms(true)}
            className="underline hover:opacity-80 cursor-pointer font-medium"
          >
            Terms of Use
          </button>
          <span> &amp; </span>
          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            className="underline hover:opacity-80 cursor-pointer font-medium"
          >
            Privacy Policy
          </button>
          {!isCapacitorNative() && (
            <>
              <span> · </span>
              <button
                type="button"
                onClick={() => setShowAbout(true)}
                className="underline hover:opacity-80 cursor-pointer font-medium"
              >
                About Otto
              </button>
              <span> · </span>
              <a
                href="/free-ai-emotional-support-india"
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState({}, '', '/free-ai-emotional-support-india');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="underline hover:opacity-80 cursor-pointer font-medium"
              >
                Mental Health Guides
              </a>
            </>
          )}
        </div>
        <div>Private, calm companion · No data sold · 17+ age requirement</div>
      </div>

      <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />
      <PrivacyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
    </div>
  );
};
