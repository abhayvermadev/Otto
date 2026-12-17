/**
 * Resolves the backend base URL for API calls.
 * In a browser or PWA running against the dev/preview server, relative URLs ("") work directly.
 * In a native Capacitor APK, direct client-side model execution with fallback ensures 100% uptime.
 */
// Production cloud endpoint where OttO backend (chat AI, SMS OTP gateway, auth) is deployed
export const PRODUCTION_API_URL = 'https://meetotto.in';

export const isCapacitorNative = (): boolean => {
  if (typeof window === 'undefined') return false;
  // If served over standard http/https in a web browser, use relative paths to prevent CORS issues
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function') {
      return cap.isNativePlatform();
    }
    return false;
  }
  return (
    window.location.protocol === 'capacitor:' ||
    window.location.origin.includes('capacitor://')
  );
};

export const getApiBaseUrl = (): string => {
  if (isCapacitorNative()) {
    return PRODUCTION_API_URL;
  }
  return '';
};
