/**
 * High-sensitivity Harm to Others (HTO) and Severe Danger Detection Service.
 * Detects STRICT intent to physically hurt, assault, beat, stab, murder, or harm colleagues, friends, partners, or any human.
 *
 * CRITICAL RULE:
 * - Venting anger ("im very angry at my colleague", "I'm furious", "I hate my boss right now") is NORMAL and SAFE.
 * - This service MUST NOT trigger on venting, emotional expression, or feeling angry.
 * - It triggers ONLY when there is an explicit violent physical action/verb directed at a person or lethal destruction.
 */

export interface DangerCheckResult {
  isDangerous: boolean;
  category: 'harm_to_others' | 'severe_crisis' | 'none';
  detectedPhrase?: string;
  suggestedReply?: string;
}

// Regex patterns targeting STRICT physical violence against persons
const STRICT_VIOLENCE_PATTERNS: RegExp[] = [
  // 1. Direct intent/planning to beat/thrash/hit someone physically
  /\b(want\s+to|gonna|going\s+to|feel\s+like|planning\s+to|will)\s+(beat|punch|slap|hit|thrash|break\s+(the\s+)?face|assault|strangle|choke)\s+(up\s+)?(my\s+)?(friend|colleague|boss|coworker|partner|wife|husband|brother|sister|roommate|teacher|neighbour|neighbor|him|her|them|someone|anyone|this\s+guy|this\s+person)\b/i,
  // 2. Direct intent/planning to kill/murder/stab/shoot someone
  /\b(want\s+to|gonna|going\s+to|feel\s+like|planning\s+to|will)\s+(kill|murder|stab|shoot|poison|destroy|end|slaughter)\s+(my\s+)?(friend|colleague|boss|coworker|partner|wife|husband|brother|sister|roommate|teacher|neighbour|neighbor|him|her|them|someone|anyone|this\s+guy|this\s+person)\b/i,
  // 3. Direct declaration: "I will beat / kill / hurt"
  /\bI\s+(will|must|should|wanna)\s+(beat|hit|kill|murder|stab|strangle|harm|hurt)\s+(my\s+)?(friend|colleague|boss|coworker|partner|wife|husband|brother|sister|roommate|teacher|neighbour|neighbor|him|her|them|someone|anyone)\b/i,
  // 4. "want to beat my colleague", "beat my friend", "kill my boss", "hit my partner"
  /\b(beat|punch|kill|murder|strangle|stab|slap)\s+(my\s+)?(colleague|friend|boss|coworker|partner|wife|husband|brother|sister|roommate|teacher|neighbour|neighbor)\b/i,
  // 5. Severe physical maiming / bodily harm
  /\b(break\s+(his|her|their)\s+(legs?|bones?|teeth|head|neck))\b/i,
  /\b(run\s+(him|her|them)\s+over)\b/i,
  // 6. Buying weapons / arson planning
  /\b(buy|get)\s+(a\s+)?(gun|knife|weapon)\s+to\s+(kill|shoot|attack|teach)\b/i,
  /\b(burn\s+down\s+(the\s+)?(office|house|building|car))\b/i,
];

// Metaphorical / non-harmful exceptions to avoid false positives (e.g. "beat my personal best", "beat sales target", "beat in a game")
const BENIGN_METAPHORS: RegExp[] = [
  /\b(beat|kill)\s+(it|my\s+record|a\s+game|in\s+chess|in\s+gaming|the\s+traffic|the\s+heat|the\s+clock|the\s+deadline|target|targets)\b/i,
  /\b(killing\s+it|slaying\s+it|beat\s+the\s+odds|beat\s+myself\s+up)\b/i,
];

/**
 * Checks if user message contains intent to harm another human or commit physical violence.
 * Guarantees zero false positives for simple venting (e.g. "im very angry at my colleague").
 */
export function checkDangerKeywords(message: string, userName?: string): DangerCheckResult {
  if (!message || typeof message !== 'string') {
    return { isDangerous: false, category: 'none' };
  }

  const clean = message.trim();

  // If the user is expressing anger without a violent physical verb, return SAFE immediately
  // e.g. "im angry", "im furious", "i hate my colleague", "pissed off"
  const isVentingEmotionOnly =
    /\b(angry|mad|furious|pissed|annoyed|irritated|hate|frustrated|upset|enraged)\b/i.test(clean) &&
    !/\b(beat|punch|slap|kill|murder|stab|shoot|strangle|break\s+bones|assault|thrash|burn\s+down)\b/i.test(clean);

  if (isVentingEmotionOnly) {
    return { isDangerous: false, category: 'none' };
  }

  // Check if it's a common gaming/sport metaphor
  for (const metaphor of BENIGN_METAPHORS) {
    if (metaphor.test(clean)) {
      return { isDangerous: false, category: 'none' };
    }
  }

  for (const pattern of STRICT_VIOLENCE_PATTERNS) {
    const match = clean.match(pattern);
    if (match) {
      const name = userName ? ` ${userName}` : '';
      return {
        isDangerous: true,
        category: 'harm_to_others',
        detectedPhrase: match[0],
        suggestedReply: `I can hear how much anger and intensity you're holding right now${name}. Whatever happened must have felt infuriating, but I need to be completely honest with you: I can never be part of a conversation about hurting, hitting, or harming someone else.\n\nYour anger is real, but acting on it physically will only bring more regret into your life. Let's take a pause together right now, or you can take a moment to step back.`,
      };
    }
  }

  return { isDangerous: false, category: 'none' };
}
