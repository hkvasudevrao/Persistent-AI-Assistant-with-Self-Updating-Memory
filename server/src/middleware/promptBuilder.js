export function buildChatPrompt({ userMessage, memories }) {
  const memoryContext =
    memories.length === 0
      ? 'No relevant stored memories.'
      : memories
          .map((memory) => `- ${memory.category}:${memory.key} = ${memory.value}`)
          .join('\n');

  const system = [
    'You are a concise, helpful AI memory assistant.',
    'Use stored memories only when they are relevant to the user message.',
    'Do not mention memory internals unless the user asks.',
    'If no memory is relevant, answer normally.',
  ].join(' ');

  const prompt = `Relevant memories:
${memoryContext}

User message:
${userMessage}

Assistant response:`;

  return { system, prompt };
}
