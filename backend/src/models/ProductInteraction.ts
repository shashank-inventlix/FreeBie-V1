import mongoose, { Schema, Document } from 'mongoose';

export interface IProductInteraction extends Document {
  user_id: mongoose.Types.ObjectId;
  product_id: mongoose.Types.ObjectId; // or String if products are sourced externally
  interaction_type: 'viewed' | 'clicked' | 'saved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const productInteractionSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product_id: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    interaction_type: { 
      type: String, 
      enum: ['viewed', 'clicked', 'saved', 'rejected'], 
      required: true 
    },
  },
  { timestamps: true }
);

// Indexing to easily query user interactions for recommendation engine
productInteractionSchema.index({ user_id: 1, interaction_type: 1 });
productInteractionSchema.index({ user_id: 1, product_id: 1 }, { unique: false });

export const ProductInteraction = mongoose.model<IProductInteraction>('ProductInteraction', productInteractionSchema);
