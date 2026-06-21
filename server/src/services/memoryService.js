import { Memory } from '../models/Memory.js';

export async function upsertMemory(memoryInput) {
  const existing = await Memory.findOne({ key: memoryInput.key, active: true });

  if (!existing) {
    return Memory.create(memoryInput);
  }

  if (existing.value !== memoryInput.value) {
    existing.history.push({
      value: existing.value,
      sourceMessage: existing.sourceMessage,
      confidence: existing.confidence,
      timestamp: existing.updatedAt || existing.createdAt || new Date(),
    });
  }

  existing.category = memoryInput.category;
  existing.value = memoryInput.value;
  existing.confidence = memoryInput.confidence;
  existing.sourceMessage = memoryInput.sourceMessage;

  return existing.save();
}
