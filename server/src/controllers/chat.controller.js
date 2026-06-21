import { Conversation } from '../models/Conversation.js';
import { shouldExtractMemory } from '../middleware/memoryTrigger.js';
import { extractStructuredMemory } from '../middleware/memoryExtractor.js';
import { retrieveRelevantMemories } from '../middleware/memoryRetriever.js';
import { buildChatPrompt } from '../middleware/promptBuilder.js';
import { generateWithOllama } from '../services/ollamaClient.js';
import { upsertMemory } from '../services/memoryService.js';

export async function createChatCompletion(req, res, next) {
  try {
    const userMessage = String(req.body.message || '').trim();

    if (!userMessage) {
      return res.status(400).json({ error: 'message is required' });
    }

    const trigger = shouldExtractMemory(userMessage);
    let storedMemory = null;
    let extractionError = null;

    if (trigger.triggered) {
      try {
        const extracted = await extractStructuredMemory(userMessage);
        storedMemory = await upsertMemory(extracted);
      } catch (error) {
        extractionError = error.message;
        console.warn('Memory extraction skipped after model error:', error.message);
      }
    }

    const relevantMemories = await retrieveRelevantMemories(userMessage);
    const { system, prompt } = buildChatPrompt({ userMessage, memories: relevantMemories });
    const assistantResponse = await generateWithOllama({
      system,
      prompt,
      options: { temperature: 0.3, num_predict: 384 },
    });

    const conversation = await Conversation.create({
      userMessage,
      assistantResponse,
      memoriesUsed: relevantMemories.map((memory) => memory._id),
      memoryExtractionTriggered: trigger.triggered,
    });

    res.status(201).json({
      message: assistantResponse,
      conversation,
      memoryExtraction: {
        triggered: trigger.triggered,
        matchedPattern: trigger.matchedPattern,
        storedMemory,
        error: extractionError,
      },
      memoriesUsed: relevantMemories,
    });
  } catch (error) {
    next(error);
  }
}
