import { env } from '../config/env.js';

export async function generateWithOllama({ prompt, system, format = undefined, options = {} }) {
  const response = await fetch(`${env.ollamaBaseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: env.ollamaModel,
      prompt,
      system,
      stream: false,
      format,
      keep_alive: env.ollamaKeepAlive,
      options: {
        temperature: 0.2,
        num_ctx: 2048,
        num_predict: 384,
        ...options,
      },
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Ollama request failed (${response.status}): ${detail}`);
  }

  const data = await response.json();
  return data.response?.trim() || '';
}
