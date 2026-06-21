import { Conversation } from '../models/Conversation.js';

export async function listConversations(_req, res, next) {
  try {
    const conversations = await Conversation.find()
      .sort({ timestamp: 1 })
      .limit(100)
      .populate('memoriesUsed')
      .lean();

    res.json(conversations);
  } catch (error) {
    next(error);
  }
}
