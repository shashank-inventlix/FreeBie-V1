import { Schema, model, Document, Types } from 'mongoose';

export interface IVirtualTryOn {
  userId: Types.ObjectId;
  productId: Types.ObjectId;
  generatedImageUrl: string;
  generatedImagePublicId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type IVirtualTryOnDocument = IVirtualTryOn & Document;

const virtualTryOnSchema = new Schema<IVirtualTryOn>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    generatedImageUrl: {
      type: String,
      required: true,
    },
    generatedImagePublicId: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const VirtualTryOn = model<IVirtualTryOn>('VirtualTryOn', virtualTryOnSchema);
export default VirtualTryOn;
