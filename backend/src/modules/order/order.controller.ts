import { Request, Response } from 'express';
import { Order } from '../../models/Order';
import { Product } from '../../models/Product';
import { asyncHandler } from '../../utils/asyncHandler';

export const getOrders = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?._id;
  
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  let orders = await Order.find({ userId }).sort({ createdAt: -1 });

  // Seed dynamic orders from DB if empty
  if (orders.length === 0) {
    const randomProducts = await Product.aggregate([{ $sample: { size: 5 } }]);
    
    if (randomProducts.length > 0) {
      const seedData = randomProducts.map((prod, index) => {
        const isCompleted = index === 0; // make at least one completed
        return {
          userId,
          orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
          productId: prod.productId,
          name: prod.title,
          price: prod.finalPrice || prod.price,
          thumbnail: prod.thumbnail,
          size: 'M',
          status: isCompleted ? 'Delivered' : 'Packing',
          type: isCompleted ? 'Completed' : 'Ongoing'
        };
      });
      await Order.insertMany(seedData);
      orders = await Order.find({ userId }).sort({ createdAt: -1 });
    }
  }

  return res.status(200).json({
    success: true,
    data: orders
  });
});

export const createOrders = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?._id;
  
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const items = req.body.items || req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'No items provided' });
  }

  const newOrders = items.map(item => ({
    userId,
    orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
    productId: item.productId || item.id,
    name: item.title || item.name,
    price: item.price || item.finalPrice,
    thumbnail: item.thumbnail || item.image,
    size: item.selectedSize || item.size || 'M',
    status: 'Packing',
    type: 'Ongoing'
  }));

  await Order.insertMany(newOrders);

  return res.status(201).json({
    success: true,
    message: 'Orders created successfully',
    data: newOrders
  });
});
