const triggerPatterns = [
  /\bi like\s+(.+)/i,
  /\bmy favorite\s+(.+)/i,
  /\bremember that\s+(.+)/i,
  /\bi work as\s+(.+)/i,
  /\bi am a[n]?\s+(.+)/i,
  /\bi enjoy\s+(.+)/i,
  /\bi prefer\s+(.+)/i,
  /\bi'm building\s+(.+)/i,
  /\bi am building\s+(.+)/i,
  /\bmy project\s+(.+)/i,
  /\bi study\s+(.+)/i,
];

export function shouldExtractMemory(message) {
  if (!message || typeof message !== 'string') {
    return { triggered: false, matchedPattern: null };
  }

  const matched = triggerPatterns.find((pattern) => pattern.test(message));
  return {
    triggered: Boolean(matched),
    matchedPattern: matched?.source || null,
  };
}
