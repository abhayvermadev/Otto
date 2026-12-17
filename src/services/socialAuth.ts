import { SocialLogin } from '@capgo/capacitor-social-login';
import {
  signInWithCredential,
  signInWithPopup,
  GoogleAuthProvider,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { isCapacitorNative } from './apiConfig';
import firebaseConfig from '../../firebase-applet-config.json';

let isPluginInitialized = false;

const GOOGLE_WEB_CLIENT_ID =
  firebaseConfig.oAuthClientId ||
  '640070264053-b80mkge8inlptks9bbigjt2otg6lkb3u.apps.googleusercontent.com';

/**
 * Initializes native social login plugin on Android/iOS
 */
export async function initSocialLogin(): Promise<void> {
  if (isPluginInitialized || !isCapacitorNative()) return;
  try {
    await SocialLogin.initialize({
      google: {
        webClientId: GOOGLE_WEB_CLIENT_ID,
      },
    });
    isPluginInitialized = true;
  } catch (err) {
    console.warn('[SocialAuth] SocialLogin.initialize failed:', err);
  }
}

/**
 * Performs Google Sign-In seamlessly across Native Android (via Android Credential Manager / Play Services)
 * and Web (via Firebase signInWithPopup).
 */
export async function signInWithGoogleUniversal(): Promise<User> {
  // If running in Capacitor native Android app, use native Play Services / Credential Manager
  if (isCapacitorNative()) {
    try {
      await initSocialLogin();
      const loginRes = await SocialLogin.login({
        provider: 'google',
        options: {
          scopes: ['email', 'profile'],
        },
      });

      const resResult = loginRes.result as any;
      const idToken = resResult?.idToken;

      if (!idToken) {
        throw new Error('No ID token received from Google native sign in.');
      }

      // Exchange Google ID token for Firebase Auth user credential
      const credential = GoogleAuthProvider.credential(idToken);
      const userCred = await signInWithCredential(auth, credential);
      return userCred.user;
    } catch (nativeErr: any) {
      console.warn('[SocialAuth] Native Google login encountered an issue, trying web auth popup fallback:', nativeErr);

      const errorStr = String(
        nativeErr?.message ||
        nativeErr?.errorMessage ||
        nativeErr?.code ||
        (typeof nativeErr === 'string' ? nativeErr : JSON.stringify(nativeErr))
      );

      // If user explicitly cancelled native dialog
      if (
        nativeErr?.code === 'USER_CANCELLED' ||
        errorStr.includes('cancel') ||
        errorStr.includes('16:') ||
        errorStr.includes('closed')
      ) {
        throw new Error('Sign-in cancelled.');
      }

      // Secondary fallback: Try web popup
      try {
        const popupRes = await signInWithPopup(auth, googleProvider);
        if (popupRes?.user) {
          return popupRes.user;
        }
      } catch (fallbackErr) {
        console.warn('[SocialAuth] Web popup fallback also failed:', fallbackErr);
      }

      // If Android Play Services / SHA-1 integrity is not registered in Firebase
      if (
        errorStr.includes('10:') ||
        errorStr.includes('DEVELOPER_ERROR')
      ) {
        throw new Error(
          'Google Error 10 (DEVELOPER_ERROR): Signature mismatch. If you are testing a local build or APK, you must also add your "Upload key certificate" SHA-1 from Google Play Console to Firebase. The "App signing key" SHA-1 only applies to apps downloaded directly from Play Store. (Also allow 10–15 min for Google servers to sync).'
        );
      }

      if (errorStr.includes('12500') || errorStr.includes('SIGN_IN_FAILED')) {
        throw new Error(
          'Google Error 12500: Please ensure a Support Email is configured in Firebase Console under Authentication > Sign-in method > Google.'
        );
      }

      throw new Error(
        `Google Sign-In failed (${errorStr || 'native error'}). Please use Mobile OTP or Email & Password below.`
      );
    }
  }

  // Web Browser / PWA environment: use Firebase signInWithPopup
  const popupRes = await signInWithPopup(auth, googleProvider);
  return popupRes.user;
}
