import mongoose, { Document, Schema } from 'mongoose';

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  orderNumber: string;
  productId: string;
  name: string;
  price: number;
  thumbnail: string;
  size: string;
  status: string; // 'In Transit', 'Picked', 'Packing', 'Delivered'
  type: string; // 'Ongoing', 'Completed'
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderNumber: { type: String, required: true },
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    thumbnail: { type: String, required: true },
    size: { type: String, default: 'M' },
    status: { type: String, required: true },
    type: { type: String, enum: ['Ongoing', 'Completed'], required: true },
  },
  { timestamps: true }
);

export const Order = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
