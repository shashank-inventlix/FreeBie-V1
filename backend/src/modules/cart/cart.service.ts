import { Cart, ICartItem } from '../../models/Cart';
import { ApiError } from '../../utils/ApiError';

export class CartService {
  public static async getCart(userId: string) {
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }
    
    return cart;
  }

  public static async addToCart(userId: string, item: ICartItem) {
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }

    const itemSize = item.size || 'M';
    
    // Find existing item with same productId and size
    const existingItemIndex = cart.items.findIndex(
      (i: any) => i.productId === item.productId && (i.size || 'M') === itemSize
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += item.quantity || 1;
    } else {
      cart.items.push({ ...item, size: itemSize, addedAt: new Date() });
    }

    await cart.save();
    return cart;
  }

  public static async updateQuantity(userId: string, productId: string, size: string, quantity: number) {
    const cart = await Cart.findOne({ userId });
    
    if (!cart) {
      throw new ApiError(404, 'Cart not found');
    }

    const itemSize = size || 'M';
    const existingItemIndex = cart.items.findIndex(
      (i: any) => i.productId === productId && (i.size || 'M') === itemSize
    );

    if (existingItemIndex === -1) {
      throw new ApiError(404, 'Item not found in cart');
    }

    if (quantity <= 0) {
      cart.items.splice(existingItemIndex, 1);
    } else {
      cart.items[existingItemIndex].quantity = quantity;
    }

    await cart.save();
    return cart;
  }

  public static async removeFromCart(userId: string, productId: string, size: string) {
    const cart = await Cart.findOne({ userId });
    
    if (!cart) return cart;

    const itemSize = size || 'M';
    cart.items = cart.items.filter(
      (i: any) => !(i.productId === productId && (i.size || 'M') === itemSize)
    );

    await cart.save();
    return cart;
  }

  public static async clearCart(userId: string) {
    const cart = await Cart.findOne({ userId });
    
    if (!cart) return cart;

    cart.items = [];
    await cart.save();
    return cart;
  }
}
