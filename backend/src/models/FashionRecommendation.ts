import mongoose, { Schema, Document } from 'mongoose';

export interface IFashionRecommendation extends Document {
  user_id: mongoose.Types.ObjectId;
  analysis_id?: mongoose.Types.ObjectId;
  conversation_id: mongoose.Types.ObjectId;
  occasion?: string;
  recommendation: string;
  createdAt: Date;
  updatedAt: Date;
}

const fashionRecommendationSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    analysis_id: { type: Schema.Types.ObjectId, ref: 'SkinToneAnalysis' },
    conversation_id: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true },
    occasion: { type: String },
    recommendation: { type: String, required: true },
  },
  { timestamps: true }
);

// Indexing for faster retrieval
fashionRecommendationSchema.index({ user_id: 1, conversation_id: 1 });

export const FashionRecommendation = mongoose.model<IFashionRecommendation>('FashionRecommendation', fashionRecommendationSchema);
