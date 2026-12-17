import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response } from 'express';
import { GoogleGenAI, Modality } from '@google/genai';
import { recordUserVoice, isUserRestricted, getSystemControls } from './adminService.ts';

// In-memory cache with max entries limit for synthesized voice notes
const ttsCache = new Map<string, { audioContent: string; mimeType: string }>();
const MAX_TTS_CACHE_ENTRIES = 300;

function setTtsCache(key: string, value: { audioContent: string; mimeType: string }) {
  if (ttsCache.size >= MAX_TTS_CACHE_ENTRIES) {
    const firstKey = ttsCache.keys().next().value;
    if (firstKey) ttsCache.delete(firstKey);
  }
  ttsCache.set(key, value);
}

let genAIClient: GoogleGenAI | null = null;
let currentApiKey = '';

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) return null;
  if (!genAIClient || apiKey !== currentApiKey) {
    currentApiKey = apiKey;
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 15000,
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

/**
 * Wraps raw 16-bit linear PCM audio into a standard 44-byte RIFF WAV container
 * so any browser's HTML5 <audio> element can play and scrub it natively.
 */
function pcmToWav(pcmBase64: string, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): string {
  const pcmBuffer = Buffer.from(pcmBase64, 'base64');
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavHeader = Buffer.alloc(44);

  // RIFF header
  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + pcmBuffer.length, 4);
  wavHeader.write('WAVE', 8);

  // fmt subchunk
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  wavHeader.writeUInt16LE(1, 20);  // AudioFormat (1 for PCM)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);

  // data subchunk
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  const wavBuffer = Buffer.concat([wavHeader, pcmBuffer]);
  return wavBuffer.toString('base64');
}

export async function handleTtsApi(
  req: Request | IncomingMessage,
  res: Response | ServerResponse
) {
  if (req.method !== 'POST') {
    if ('status' in res && typeof res.status === 'function') {
      return (res as Response).status(405).json({ error: 'Method not allowed' });
    }
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const sendResponse = (statusCode: number, data: any) => {
    if ('status' in res && typeof res.status === 'function') {
      return (res as Response).status(statusCode).json(data);
    }
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  const processTts = async (data: any) => {
    try {
      const text = (data?.text || '').trim();
      const userId = data?.userId;
      const userEmail = data?.userEmail;

      if (!text) {
        return sendResponse(400, { error: 'text is required' });
      }

      // Check system voice toggle
      if (getSystemControls().isVoiceGenerationDisabled) {
        return sendResponse(503, { error: 'Voice note audio generation is currently disabled by system administrator.' });
      }

      // Check user restriction
      const userRestr = isUserRestricted(userId);
      if (userRestr.restricted) {
        return sendResponse(403, { error: userRestr.reason || 'Audio generation restricted for this account.' });
      }

      try {
        recordUserVoice({ userId, userEmail, transcriptLength: text.length });
      } catch (err) {
        // non-blocking
      }

      // Check cache first for instant response (v7: crisp, friendly, grounded companion tone)
      const cacheKey = `v7:${text}`;
      if (ttsCache.has(cacheKey)) {
        const cached = ttsCache.get(cacheKey)!;
        return sendResponse(200, { audioContent: cached.audioContent, mimeType: cached.mimeType, cached: true });
      }

      const ai = getGenAI();

      // 1. Primary engine: Gemini Flash TTS (with multi-model fallback for quota resilience)
      if (ai) {
        const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'];
        for (const ttsModel of ttsModels) {
          try {
            const response = await ai.models.generateContent({
              model: ttsModel,
              contents: [
                {
                  parts: [
                    {
                      text: `Speak in a warm, clear, friendly, and grounded voice with natural enunciation: "${text}"`,
                    },
                  ],
                },
              ],
              config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Puck' },
                  },
                },
              },
            });

            const part = response.candidates?.[0]?.content?.parts?.[0];
            const rawAudioData = part?.inlineData?.data;
            const incomingMime = part?.inlineData?.mimeType || '';

            if (rawAudioData) {
              let finalBase64 = rawAudioData;
              let finalMime = 'audio/wav';

              if (incomingMime.includes('wav') || incomingMime.includes('mp3') || incomingMime.includes('mpeg')) {
                finalBase64 = rawAudioData;
                finalMime = incomingMime;
              } else {
                // Convert 24kHz linear PCM to playable standard WAV
                finalBase64 = pcmToWav(rawAudioData, 24000, 1, 16);
                finalMime = 'audio/wav';
              }

              setTtsCache(cacheKey, { audioContent: finalBase64, mimeType: finalMime });
              return sendResponse(200, { audioContent: finalBase64, mimeType: finalMime });
            }
          } catch (geminiTtsErr: any) {
            console.warn(`Gemini TTS (${ttsModel}) note:`, geminiTtsErr?.message || geminiTtsErr);
          }
        }
      }

      // 2. Secondary fallback: Google Cloud Text-to-Speech synthesize API
      const apiKey = process.env.GEMINI_API_KEY || '';
      if (apiKey) {
        try {
          const ttsUrl = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`;
          const ttsRes = await fetch(ttsUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              input: { text },
              voice: {
                languageCode: 'en-US',
                name: 'en-US-Neural2-F',
                ssmlGender: 'FEMALE',
              },
              audioConfig: {
                audioEncoding: 'MP3',
                speakingRate: 1.0,
                pitch: 0.0,
                volumeGainDb: 0.0,
              },
            }),
          });

          if (ttsRes.ok) {
            const ttsData = await ttsRes.json();
            if (ttsData.audioContent) {
              setTtsCache(cacheKey, { audioContent: ttsData.audioContent, mimeType: 'audio/mp3' });
              return sendResponse(200, { audioContent: ttsData.audioContent, mimeType: 'audio/mp3' });
            }
          }
        } catch (cloudTtsErr) {
          console.warn('Cloud TTS fallback attempt:', cloudTtsErr);
        }
      }

      // 3. Fallback: Notify client to use browser speech synthesis
      return sendResponse(200, { audioContent: null, fallbackToBrowser: true });
    } catch (err: any) {
      console.error('Error handling /api/tts:', err);
      return sendResponse(200, { audioContent: null, fallbackToBrowser: true });
    }
  };

  const expressBody = (req as any).body;
  if (expressBody && typeof expressBody === 'object' && Object.keys(expressBody).length > 0) {
    await processTts(expressBody);
    return;
  }

  let body = '';
  let finished = false;
  const timer = setTimeout(() => {
    if (!finished) {
      finished = true;
      try {
        processTts(JSON.parse(body || '{}'));
      } catch {
        processTts({});
      }
    }
  }, 3000);

  req.on('data', (chunk) => {
    body += chunk;
  });

  req.on('end', async () => {
    if (!finished) {
      finished = true;
      clearTimeout(timer);
      try {
        await processTts(JSON.parse(body || '{}'));
      } catch {
        await processTts({});
      }
    }
  });
}
