import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  userMessage: { type: String, required: true, trim: true },
  assistantResponse: { type: String, required: true, trim: true },
  memoriesUsed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Memory' }],
  memoryExtractionTriggered: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now, index: true },
});

export const Conversation = mongoose.model('Conversation', conversationSchema);
