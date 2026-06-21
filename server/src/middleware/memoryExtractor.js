import { z } from 'zod';
import { generateWithOllama } from '../services/ollamaClient.js';

const extractedMemorySchema = z.object({
  category: z.enum(['preference', 'occupation', 'project', 'goal', 'interest', 'skill', 'education']),
  key: z.string().min(2).max(80),
  value: z.string().min(1).max(240),
  confidence: z.number().min(0).max(1).default(0.75),
});

export async function extractStructuredMemory(userMessage) {
  const system = [
    'Extract exactly one durable user memory from the message.',
    'Return JSON only with category, key, value, confidence.',
    'Use snake_case keys for the memory key.',
    'Do not include explanations or markdown.',
    'If the message contains a replacement for an existing preference, make the key stable.',
  ].join(' ');

  const prompt = `User message: ${JSON.stringify(userMessage)}

Categories: preference, occupation, project, goal, interest, skill, education.
Examples:
"My favorite language is Rust" -> {"category":"preference","key":"favorite_language","value":"Rust","confidence":0.9}
"I work as a backend engineer" -> {"category":"occupation","key":"occupation","value":"backend engineer","confidence":0.9}
"I'm building a personal CRM" -> {"category":"project","key":"current_project","value":"personal CRM","confidence":0.85}

JSON:`;

  const raw = await generateWithOllama({
    system,
    prompt,
    format: 'json',
    options: { temperature: 0, num_predict: 160 },
  });

  const parsed = JSON.parse(raw);
  const memory = extractedMemorySchema.parse(parsed);

  return {
    ...memory,
    key: normalizeMemoryKey(memory.key),
    value: memory.value.trim(),
    sourceMessage: userMessage,
  };
}

function normalizeMemoryKey(key) {
  return key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}
