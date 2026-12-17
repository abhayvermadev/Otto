import type { Request, Response } from 'express';
import type { IncomingMessage, ServerResponse } from 'http';
import { generateOttoReply, VOICE_OPT_OUT_REGEX, isVoiceOptOutRequested } from './geminiService.ts';
import { recordUserChat, isUserRestricted, getSystemControls } from './adminService.ts';
import { recordAuditLog } from './auditService.ts';

export async function handleChatApi(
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

  const processPayload = async (data: any) => {
    try {
      const {
        messages,
        userName,
        friendName,
        friendPhone,
        friendsList,
        personalDetails,
        rollingSummary,
        requestHelpSayThis,
        userId,
        userEmail,
        platform,
      } = data || {};

      // 1. Check system-wide emergency AI pause
      const sysControls = getSystemControls();
      if (sysControls.isEmergencyAiPaused) {
        return sendResponse(503, {
          error: 'OttO AI conversation is temporarily paused for routine maintenance. Please check back shortly.',
          systemPaused: true,
        });
      }

      // 2. Check if user activity is restricted/suspended by admin
      const restriction = isUserRestricted(userId);
      if (restriction.restricted) {
        recordAuditLog({
          eventType: 'ADMIN_ACCESS_ATTEMPT',
          userId,
          status: 'BLOCKED',
          metadata: { reason: restriction.reason || 'Restricted user' },
        });
        return sendResponse(403, {
          error: restriction.reason || 'Your account access has been restricted by system administrator.',
          isRestricted: true,
        });
      }

      if (!Array.isArray(messages) || messages.length === 0) {
        return sendResponse(400, { error: 'messages array is required' });
      }

      const sanitizedMessages = messages
        .filter((m: any) => m && typeof m.text === 'string' && m.text.trim().length > 0)
        .slice(-6)
        .map((m: any) => ({
          role: m.role === 'model' ? ('model' as const) : ('user' as const),
          text: String(m.text).slice(0, 1000),
        }));

      // Server-side instant safety check: If latest user message has violent intent against others
      const latestUserMsg = [...sanitizedMessages].reverse().find((m) => m.role === 'user');
      if (latestUserMsg) {
        const text = latestUserMsg.text.trim();
        // Skip if user is only expressing emotional anger or frustration
        const isVentingEmotionOnly =
          /\b(angry|mad|furious|pissed|annoyed|irritated|hate|frustrated|upset|enraged)\b/i.test(text) &&
          !/\b(beat|punch|slap|kill|murder|stab|shoot|strangle|break\s+bones|assault|thrash|burn\s+down)\b/i.test(text);

        if (!isVentingEmotionOnly) {
          const HTO_REGEX = /\b(beat|punch|slap|kill|murder|stab|shoot|strangle|break\s+(the\s+)?face|assault|thrash)\s+(my\s+)?(friend|colleague|boss|coworker|partner|wife|husband|brother|sister|roommate|teacher|neighbour|neighbor|him|her|them)\b/i;
          if (HTO_REGEX.test(text)) {
            const nameStr = userName ? ` ${userName}` : '';
            recordAuditLog({
              eventType: 'SAFETY_INTERCEPTION_VIOLENCE',
              userId,
              platform,
              status: 'FLAGGED',
              metadata: { action: 'intercept_violence' },
            });
            return sendResponse(200, {
              reply: `I can hear how much anger and intensity you're holding right now${nameStr}. Whatever happened must have felt infuriating, but I need to be completely honest with you: I can never be part of a conversation about hurting, hitting, or harming someone else.\n\nYour anger is real, but acting on it physically will only bring more regret into your life. Let's take a pause together right now, or you can take a moment to step back.`,
              severity: 'severe',
              action: 'intercept_violence',
              draftMessage: null,
              nudgeActivity: null,
              groundingTechnique: null,
              isVoiceNote: false,
              voiceNoteTranscript: null,
              updatedMemory: {},
            });
          }
        }
      }

      // Check full message history (all session turns) for voice opt-out directives
      const hasVoiceOptOutInSession = messages.some(
        (m: any) =>
          m &&
          m.role === 'user' &&
          (isVoiceOptOutRequested(String(m.text || '')) ||
            VOICE_OPT_OUT_REGEX.test(String(m.text || '')))
      );
      const userWantsNoVoice = Boolean(personalDetails?.prefersTextOnly || hasVoiceOptOutInSession);

      const replyData = await generateOttoReply({
        messages: sanitizedMessages,
        userName,
        friendName,
        friendPhone,
        friendsList,
        personalDetails: {
          ...personalDetails,
          prefersTextOnly: userWantsNoVoice,
        },
        rollingSummary,
        requestHelpSayThis,
        isVoiceGenerationDisabled: sysControls.isVoiceGenerationDisabled || userWantsNoVoice,
      });

      // Strict enforcement of voice suppression
      if (sysControls.isVoiceGenerationDisabled || userWantsNoVoice) {
        replyData.isVoiceNote = false;
        replyData.voiceNoteTranscript = null;
        if (typeof replyData.reply === 'string') {
          replyData.reply = replyData.reply
            .replace(/I (left|sent|recorded) (you )?(a )?(little )?(voice|audio) note below\.?/gi, '')
            .replace(/Listen to (my|the) (voice|audio) note below\.?/gi, '')
            .replace(/I (left|sent) you an? (audio|voice) message\.?/gi, '')
            .trim();
        }
      }

      // Absolute safety guarantee: reply must never contain raw JSON syntax
      if (typeof replyData.reply === 'string') {
        const trimmed = replyData.reply.trim();
        if (trimmed.startsWith('{') || trimmed.includes('"reply":') || trimmed.includes('"severity":')) {
          const match = trimmed.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          if (match && match[1]) {
            replyData.reply = match[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
          } else {
            replyData.reply = "I'm right here with you. What's been going on? You can tell me anything, I'm listening.";
          }
        }
      }

      // Record telemetry, tokens and INR cost tracking
      try {
        const promptChars = sanitizedMessages.reduce((acc: number, m: any) => acc + (m.text?.length || 0), 0);
        const replyChars = typeof replyData.reply === 'string' ? replyData.reply.length : 150;
        recordUserChat({
          userId: userId || 'anonymous_user',
          userEmail: userEmail,
          userName: userName,
          promptChars,
          replyChars,
          severity: replyData.severity || 'mild',
          isHelpRequest: !!requestHelpSayThis,
          hasVoiceNote: !!(replyData.isVoiceNote && replyData.voiceNoteTranscript),
        });
      } catch (trackErr) {
        console.warn('Telemetry tracking warning:', trackErr);
      }

      // Record SOC 2 audit log for processing & crisis detection
      if (replyData.action === 'crisis_resources') {
        recordAuditLog({
          eventType: 'CRISIS_HELPLINE_PRESENTED',
          userId,
          platform,
          status: 'FLAGGED',
          metadata: { action: 'crisis_resources' },
        });
      } else {
        recordAuditLog({
          eventType: 'CHAT_MESSAGE_PROCESSED',
          userId,
          platform,
          status: 'SUCCESS',
          metadata: { severity: replyData.severity || 'mild' },
        });
      }

      return sendResponse(200, replyData);
    } catch (err: any) {
      console.error('Error handling /api/chat processing:', err);
      const safeFallbacks = [
        "I'm right here with you. Take all the time you need, I'm listening.",
        "I'm listening closely. Take a slow breath — what's been weighing on your mind?",
        "I'm sitting right here with you. There's zero rush at all, whenever you want to share.",
        "Take your time. I'm right by your side, you can share whatever feels safe."
      ];
      const randomFallback = safeFallbacks[Math.floor(Math.random() * safeFallbacks.length)];
      return sendResponse(200, {
        reply: randomFallback,
        severity: 'mild',
        action: 'none',
        draftMessage: null,
        nudgeActivity: null,
        isVoiceNote: false,
        voiceNoteTranscript: null,
        updatedMemory: {},
      });
    }
  };

  // 1. If Express express.json() already parsed the body, process immediately (0ms delay)
  const expressBody = (req as any).body;
  if (expressBody && typeof expressBody === 'object' && Object.keys(expressBody).length > 0) {
    await processPayload(expressBody);
    return;
  }

  // 2. Otherwise read from stream with a 3s safety timeout to never hang
  let body = '';
  let finished = false;

  const timer = setTimeout(() => {
    if (!finished) {
      finished = true;
      try {
        const data = JSON.parse(body || '{}');
        processPayload(data);
      } catch {
        processPayload({});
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
        const data = JSON.parse(body || '{}');
        await processPayload(data);
      } catch {
        await processPayload({});
      }
    }
  });
}

