import { Memory } from '../models/Memory.js';

export async function listMemories(_req, res, next) {
  try {
    const memories = await Memory.find({ active: true }).sort({ updatedAt: -1 }).lean();
    res.json(memories);
  } catch (error) {
    next(error);
  }
}

export async function updateMemory(req, res, next) {
  try {
    const memory = await Memory.findById(req.params.id);

    if (!memory || !memory.active) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    const nextValue = String(req.body.value || '').trim();
    if (!nextValue) {
      return res.status(400).json({ error: 'value is required' });
    }

    if (memory.value !== nextValue) {
      memory.history.push({
        value: memory.value,
        sourceMessage: memory.sourceMessage,
        confidence: memory.confidence,
        timestamp: memory.updatedAt || new Date(),
      });
    }

    memory.value = nextValue;
    if (req.body.category) memory.category = req.body.category;
    if (req.body.key) memory.key = String(req.body.key).trim().toLowerCase();
    if (typeof req.body.confidence === 'number') memory.confidence = req.body.confidence;
    memory.sourceMessage = req.body.sourceMessage || memory.sourceMessage;

    await memory.save();
    res.json(memory);
  } catch (error) {
    next(error);
  }
}

export async function deleteMemory(req, res, next) {
  try {
    const memory = await Memory.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true },
    );

    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
