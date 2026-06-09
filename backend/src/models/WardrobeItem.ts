import mongoose, { Document, Schema } from 'mongoose';

export interface IWardrobeItem extends Document {
  user_id: mongoose.Types.ObjectId;
  name: string;
  imageUrl: string;
  category: string;
  color?: string;
  brand?: string;
  notes?: string;
}

const WardrobeItemSchema = new Schema<IWardrobeItem>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String },
    imageUrl: { type: String, required: true },
    category: { type: String, required: true },
    color: { type: String, required: true },
    brand: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

export const WardrobeItem = mongoose.model<IWardrobeItem>('WardrobeItem', WardrobeItemSchema);
