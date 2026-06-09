import mongoose, { Schema, Document } from 'mongoose';

export interface IChatAttachment extends Document {
  message_id: mongoose.Types.ObjectId;
  imageType: string; // e.g. 'skin_tone', 'body_measurement'
  imageUrl: string;
  analysis_id?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const chatAttachmentSchema = new Schema(
  {
    message_id: { type: Schema.Types.ObjectId, ref: 'ChatMessage', required: true },
    imageType: { type: String, default: 'skin_tone' },
    imageUrl: { type: String, required: true },
    analysis_id: { type: Schema.Types.ObjectId, ref: 'SkinToneAnalysis' }
  },
  { timestamps: true }
);

// Indexing for faster retrieval by message
chatAttachmentSchema.index({ message_id: 1 });

export const ChatAttachment = mongoose.model<IChatAttachment>('ChatAttachment', chatAttachmentSchema);
