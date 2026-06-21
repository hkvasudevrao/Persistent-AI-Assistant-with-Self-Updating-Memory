import mongoose from 'mongoose';

const memoryHistorySchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true },
    sourceMessage: { type: String, required: true, trim: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

const memorySchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      enum: ['preference', 'occupation', 'project', 'goal', 'interest', 'skill', 'education'],
      index: true,
    },
    key: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    value: { type: String, required: true, trim: true },
    confidence: { type: Number, required: true, min: 0, max: 1, default: 0.75 },
    sourceMessage: { type: String, required: true, trim: true },
    history: { type: [memoryHistorySchema], default: [] },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

memorySchema.index({ key: 1, active: 1 }, { unique: true, partialFilterExpression: { active: true } });
memorySchema.index({ category: 1, value: 'text', key: 'text' });

export const Memory = mongoose.model('Memory', memorySchema);
