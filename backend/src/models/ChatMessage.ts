import mongoose, { Schema, Document } from 'mongoose';

export interface IChatMessage extends Document {
  conversation_id: mongoose.Types.ObjectId;
  role: 'user' | 'model';
  content: string;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new Schema(
  {
    conversation_id: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true },
    role: { type: String, enum: ['user', 'model'], required: true },
    content: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed }, // to store things like recommendations returned
  },
  { timestamps: true }
);

// Indexing for faster retrieval of messages by conversation
chatMessageSchema.index({ conversation_id: 1, createdAt: 1 });

export const ChatMessage = mongoose.model<IChatMessage>('ChatMessage', chatMessageSchema);
