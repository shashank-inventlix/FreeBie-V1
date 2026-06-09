import mongoose, { Schema, Document } from 'mongoose';

export interface IChatConversation extends Document {
  user_id: mongoose.Types.ObjectId;
  title: string;
  provider_used: string;
  is_archived: boolean;
  last_message_at: Date;
  createdAt: Date;
  updatedAt: Date;
}

const chatConversationSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'New Conversation' },
    provider_used: { type: String, default: 'gemini' }, // gemini, mistral, etc.
    is_archived: { type: Boolean, default: false },
    last_message_at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Indexing for faster queries by user_id
chatConversationSchema.index({ user_id: 1, last_message_at: -1 });

export const ChatConversation = mongoose.model<IChatConversation>('ChatConversation', chatConversationSchema);
