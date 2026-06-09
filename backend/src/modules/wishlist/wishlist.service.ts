import Wishlist, { IWishlistItem } from '../../models/Wishlist';
import Product from '../../models/Product';

export class WishlistService {
  /**
   * Get the user's wishlist
   */
  async getWishlist(userId: string): Promise<any[]> {
    const wishlist = await Wishlist.findOne({ userId });
    if (!wishlist || !wishlist.items.length) return [];

    const productIds = wishlist.items.map(item => item.productId);
    const products = await Product.find({ productId: { $in: productIds } }, 'productId rating totalReviews').lean();
    const productMap = new Map(products.map(p => [p.productId, p]));

    return wishlist.items.map(item => {
      const product = productMap.get(item.productId);
      const itemObj = (item as any).toObject ? (item as any).toObject() : item;
      return {
        ...itemObj,
        rating: product?.rating || 0,
        totalReviews: product?.totalReviews || 0
      };
    });
  }

  /**
   * Toggle a product in the wishlist (add if missing, remove if present)
   */
  async toggleItem(userId: string, item: Omit<IWishlistItem, 'addedAt'>): Promise<{ added: boolean; items: IWishlistItem[] }> {
    // Try to remove it first using atomic $pull
    const removedResult = await Wishlist.findOneAndUpdate(
      { userId, 'items.productId': item.productId },
      { $pull: { items: { productId: item.productId } } },
      { new: true }
    );

    if (removedResult) {
      // It was removed successfully
      return { added: false, items: removedResult.items };
    }

    // If it wasn't removed (meaning it didn't exist), try to add it using atomic $push with upsert
    const addedResult = await Wishlist.findOneAndUpdate(
      { userId },
      { $push: { items: { ...item, addedAt: new Date() } } },
      { new: true, upsert: true }
    );

    return { added: true, items: addedResult.items };
  }

  /**
   * Remove a specific item from the wishlist
   */
  async removeItem(userId: string, productId: string): Promise<IWishlistItem[]> {
    const wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) return [];

    wishlist.items = wishlist.items.filter((i) => i.productId !== productId);
    await wishlist.save();
    return wishlist.items;
  }

  /**
   * Clear entire wishlist
   */
  async clearWishlist(userId: string): Promise<void> {
    await Wishlist.findOneAndUpdate({ userId }, { items: [] });
  }
}

export const wishlistService = new WishlistService();
export default wishlistService;
