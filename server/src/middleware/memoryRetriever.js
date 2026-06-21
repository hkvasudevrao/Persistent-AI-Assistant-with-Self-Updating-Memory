import { Memory } from '../models/Memory.js';

const stopWords = new Set([
  'the',
  'and',
  'for',
  'that',
  'this',
  'with',
  'you',
  'your',
  'about',
  'what',
  'how',
  'are',
  'can',
  'could',
  'would',
  'should',
  'into',
  'from',
]);

export async function retrieveRelevantMemories(userMessage, limit = 6) {
  const keywords = tokenize(userMessage);

  if (keywords.length === 0) {
    return Memory.find({ active: true }).sort({ updatedAt: -1 }).limit(3).lean();
  }

  const regexes = keywords.slice(0, 8).map((word) => new RegExp(escapeRegex(word), 'i'));

  const relevant = await Memory.find({
    active: true,
    $or: [{ key: { $in: regexes } }, { value: { $in: regexes } }, { category: { $in: regexes } }],
  })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();

  if (relevant.length > 0) {
    return relevant;
  }

  return Memory.find({ active: true }).sort({ updatedAt: -1 }).limit(3).lean();
}

function tokenize(message) {
  return String(message || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
