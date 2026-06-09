import api from '../axios/client';
import { ICartItem } from '../../types/product.types';

export const cartService = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data.data.cart;
  },

  addToCart: async (item: ICartItem) => {
    const response = await api.post('/cart/add', item);
    return response.data.data.cart;
  },

  updateQuantity: async (productId: string, size: string, quantity: number) => {
    const response = await api.put('/cart/quantity', { productId, size, quantity });
    return response.data.data.cart;
  },

  removeFromCart: async (productId: string, size: string) => {
    const itemSize = size || 'M';
    const response = await api.delete(`/cart/remove/${productId}/${itemSize}`);
    return response.data.data.cart;
  },

  clearCart: async () => {
    const response = await api.delete('/cart/clear');
    return response.data.data.cart;
  }
};
