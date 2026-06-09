import mongoose, { Schema, Document } from 'mongoose';

export interface ISkinToneAnalysis extends Document {
  user_id: mongoose.Types.ObjectId;
  conversation_id: mongoose.Types.ObjectId;
  modelVersion: string;
  skinTone?: string;
  undertone?: string;
  season?: string;
  confidence?: any;
  dominantColors?: any[];
  metrics?: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

const skinToneAnalysisSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    conversation_id: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true },
    modelVersion: { type: String, default: 'skin-tone-v1.0' },
    skinTone: { type: String },
    undertone: { type: String },
    season: { type: String },
    confidence: { type: Schema.Types.Mixed },
    dominantColors: [{ type: Schema.Types.Mixed }],
    metrics: { type: Schema.Types.Mixed },
    status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
  },
  { timestamps: true }
);

// Indexing for faster retrieval by user
skinToneAnalysisSchema.index({ user_id: 1, status: 1 });
skinToneAnalysisSchema.index({ user_id: 1, createdAt: -1 });

export const SkinToneAnalysis = mongoose.model<ISkinToneAnalysis>('SkinToneAnalysis', skinToneAnalysisSchema);
