import { Request, Response } from 'express';
import { WardrobeItem } from '../models/WardrobeItem';

export const wardrobeController = {
  getWardrobeItems: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const items = await WardrobeItem.find({ user_id: userId }).sort({ createdAt: -1 });

      // Transform id logic to match frontend expectations
      const formattedItems = items.map(item => ({
        id: item._id.toString(),
        userId: item.user_id.toString(),
        name: item.name,
        imageUrl: item.imageUrl,
        category: item.category,
        color: item.color,
        brand: item.brand,
        notes: item.notes,
        createdAt: (item as any).createdAt
      }));

      res.json(formattedItems);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching wardrobe items', error });
    }
  },

  createWardrobeItem: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const newItem = new WardrobeItem({ ...req.body, user_id: userId });
      const savedItem = await newItem.save();

      const formattedItem = {
        id: savedItem._id.toString(),
        userId: savedItem.user_id.toString(),
        name: savedItem.name,
        imageUrl: savedItem.imageUrl,
        category: savedItem.category,
        color: savedItem.color,
        brand: savedItem.brand,
        notes: savedItem.notes,
        createdAt: (savedItem as any).createdAt
      };

      res.status(201).json(formattedItem);
    } catch (error) {
      res.status(500).json({ message: 'Error creating wardrobe item', error });
    }
  },

  updateWardrobeItem: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?._id || '000000000000000000000000';
      const updatedItem = await WardrobeItem.findOneAndUpdate(
        { _id: id, user_id: userId },
        req.body,
        { new: true }
      );
      if (!updatedItem) return res.status(404).json({ message: 'Item not found' });

      const formattedItem = {
        id: updatedItem._id.toString(),
        userId: updatedItem.user_id.toString(),
        name: updatedItem.name,
        imageUrl: updatedItem.imageUrl,
        category: updatedItem.category,
        color: updatedItem.color,
        brand: updatedItem.brand,
        notes: updatedItem.notes,
        createdAt: (updatedItem as any).createdAt
      };

      res.json(formattedItem);
    } catch (error) {
      res.status(500).json({ message: 'Error updating wardrobe item', error });
    }
  },

  deleteWardrobeItem: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?._id || '000000000000000000000000';
      const deletedItem = await WardrobeItem.findOneAndDelete({ _id: id, user_id: userId });
      if (!deletedItem) return res.status(404).json({ message: 'Item not found' });
      res.json({ message: 'Item deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Error deleting wardrobe item', error });
    }
  }
};
