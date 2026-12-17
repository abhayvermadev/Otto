import { GoogleGenAI } from '@google/genai';

let clientAI: GoogleGenAI | null = null;

function getClientAI(): GoogleGenAI | null {
  const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  if (!apiKey) return null;
  if (!clientAI) {
    clientAI = new GoogleGenAI({ apiKey });
  }
  return clientAI;
}

export interface ClientOttoReplyParams {
  messages: Array<{ role: 'user' | 'model'; text: string }>;
  userName?: string;
  friendName?: string;
  friendPhone?: string;
}

export interface ClientOttoReplyResult {
  reply: string;
  severityTag?: 'mild' | 'sustained' | 'severe';
  action?: 'none' | 'nudge_activity' | 'suggest_help_me_say_this' | 'crisis_resources' | 'intercept_violence';
  isVoiceNote?: boolean;
  voiceNoteTranscript?: string | null;
  suggestedFollowUp?: string;
  draftMessage?: string | null;
  nudgeActivity?: string | null;
  isRateLimited?: boolean;
}

export async function generateClientOttoReply(
  params: ClientOttoReplyParams
): Promise<ClientOttoReplyResult> {
  const ai = getClientAI();
  const fallbackReply = `I'm right here with you${params.userName ? `, ${params.userName}` : ''}. Take a slow breath. What is feeling heaviest right now?`;

  if (!ai) {
    return {
      reply: fallbackReply,
      severityTag: 'mild',
      action: 'none',
    };
  }

  try {
    const systemInstruction = `You are OttO, a compassionate, calm, and grounded emotional companion.
Your motto: "Here for now. Rooting for you to need me less."
You speak with quiet warmth, gentle pacing, and zero clinical jargon. Keep responses concise (2-3 sentences max) to prevent emotional overwhelm.
Address the user naturally as ${params.userName || 'friend'}.`;

    const chatContents = params.messages.map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: chatContents as any,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text?.trim() || fallbackReply;

    return {
      reply,
      severityTag: 'mild',
      action: 'none',
    };
  } catch (err) {
    console.warn('Client Gemini execution error:', err);
    return {
      reply: fallbackReply,
      severityTag: 'mild',
      action: 'none',
    };
  }
}
