/**
 * Deduplicates repeated stutters, loops, or repetitive words/phrases in generated speech or audio transcripts.
 */
export function cleanRepeatedSpeech(text: string): string {
  if (!text) return '';
  let cleaned = text.trim();

  // Deduplicate repeated single words and multi-word phrases
  cleaned = cleaned.replace(/\b([a-zA-Z0-9'-]+)(?:\s+\1\b)+/gi, '$1');
  cleaned = cleaned.replace(/\b([a-zA-Z0-9'-]+\s+[a-zA-Z0-9'-]+)(?:\s+\1\b)+/gi, '$1');
  cleaned = cleaned.replace(/\b([a-zA-Z0-9'-]+\s+[a-zA-Z0-9'-]+\s+[a-zA-Z0-9'-]+)(?:\s+\1\b)+/gi, '$1');
  cleaned = cleaned.replace(/\b([a-zA-Z0-9'-]+\s+[a-zA-Z0-9'-]+\s+[a-zA-Z0-9'-]+\s+[a-zA-Z0-9'-]+)(?:\s+\1\b)+/gi, '$1');

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  let changed = true;
  let passes = 0;

  while (changed && passes < 3) {
    changed = false;
    passes++;

    // Single token repeats
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i].toLowerCase() === tokens[i + 1].toLowerCase()) {
        tokens.splice(i + 1, 1);
        changed = true;
        break;
      }
    }

    // Sequence repeats
    if (!changed) {
      for (let len = 2; len <= 5; len++) {
        if (tokens.length < len * 2) continue;
        for (let i = 0; i <= tokens.length - len * 2; i++) {
          const phrase1 = tokens.slice(i, i + len).map(t => t.toLowerCase()).join(' ');
          const phrase2 = tokens.slice(i + len, i + len * 2).map(t => t.toLowerCase()).join(' ');
          if (phrase1 === phrase2) {
            tokens.splice(i + len, len);
            changed = true;
            break;
          }
        }
        if (changed) break;
      }
    }
  }

  return tokens.join(' ').trim();
}
