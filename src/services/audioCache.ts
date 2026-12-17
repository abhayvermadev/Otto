import { getApiBaseUrl } from './apiConfig';

const memoryAudioCache = new Map<string, string>();

export async function prefetchVoiceAudio(
  text: string,
  _uid?: string,
  _email?: string
): Promise<string | null> {
  if (!text || text.trim().length === 0) return null;
  const key = text.trim();
  if (memoryAudioCache.has(key)) {
    return memoryAudioCache.get(key)!;
  }

  try {
    const res = await fetch(`${getApiBaseUrl()}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: key }),
    });

    if (!res.ok) return null;

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    memoryAudioCache.set(key, url);
    return url;
  } catch (err) {
    console.warn('Audio prefetch failed:', err);
    return null;
  }
}

export function getCachedVoiceAudio(text: string): string | null {
  if (!text) return null;
  return memoryAudioCache.get(text.trim()) || null;
}
