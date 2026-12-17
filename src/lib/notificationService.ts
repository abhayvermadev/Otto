import type { NotificationPreferences } from '../types/index.ts';

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  morningEnabled: true,
  morningTime: '08:00',
  eveningEnabled: true,
  eveningTime: '21:30',
  permissionStatus: 'default',
  promptDismissed: false,
};

export function getNotificationPermission(): 'default' | 'granted' | 'denied' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission as 'default' | 'granted' | 'denied';
}

export async function requestNotificationPermission(): Promise<'default' | 'granted' | 'denied'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  try {
    const res = await Notification.requestPermission();
    return res as 'default' | 'granted' | 'denied';
  } catch (err) {
    console.warn('Error requesting notification permission:', err);
    return 'denied';
  }
}

export async function showLocalNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: '/icon-192.png',
          badge: '/icon-192.svg',
          tag: 'otto-gentle-anchor',
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: '/icon-192.png',
    });
    return true;
  } catch (err) {
    console.warn('Failed to display notification:', err);
    return false;
  }
}

export function getDailyMorningMessage(firstName?: string): { title: string; body: string } {
  const name = firstName ? ` ${firstName}` : '';
  const messages = [
    `Good morning${name}. No expectations today. Just one breath at a time.`,
    `A fresh morning${name}. You don't have to carry the whole mountain today, just the next step.`,
    `Morning${name}. OttO is right here in your pocket if the world gets too loud.`,
  ];
  const body = messages[Math.floor(Math.random() * messages.length)];
  return {
    title: 'OttO • Gentle Morning Anchor',
    body,
  };
}

export function getDailyEveningMessage(firstName?: string): { title: string; body: string } {
  const name = firstName ? ` ${firstName}` : '';
  const messages = [
    `You made it through the day${name}. You can let down your shoulders now.`,
    `Evening${name}. Whatever didn't get finished today can wait. Rest is productive too.`,
    `Night falls${name}. Take a deep exhale—you survived another day, and that counts.`,
  ];
  const body = messages[Math.floor(Math.random() * messages.length)];
  return {
    title: 'OttO • Soft Evening Decompression',
    body,
  };
}

export async function sendImmediateTestNotification(): Promise<boolean> {
  return await showLocalNotification(
    'OttO • Gentle Presence',
    'Notifications are active. I will whisper gentle morning and evening check-ins at your preferred times.'
  );
}

export function evaluateScheduledNotification(
  prefs: NotificationPreferences,
  firstName?: string
): { title: string; body: string; type: 'morning' | 'evening' } | null {
  if (typeof window === 'undefined' || !('Notification' in window)) return null;
  if (Notification.permission !== 'granted') return null;

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();

  if (prefs.morningEnabled && prefs.lastMorningNotificationDate !== todayStr) {
    const [mH, mM] = (prefs.morningTime || '08:00').split(':').map(Number);
    if (currentHours > mH || (currentHours === mH && currentMinutes >= mM)) {
      const msg = getDailyMorningMessage(firstName);
      return { ...msg, type: 'morning' };
    }
  }

  if (prefs.eveningEnabled && prefs.lastEveningNotificationDate !== todayStr) {
    const [eH, eM] = (prefs.eveningTime || '21:30').split(':').map(Number);
    if (currentHours > eH || (currentHours === eH && currentMinutes >= eM)) {
      const msg = getDailyEveningMessage(firstName);
      return { ...msg, type: 'evening' };
    }
  }

  return null;
}
