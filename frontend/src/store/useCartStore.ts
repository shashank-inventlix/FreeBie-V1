import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ICartItem } from '../types/product.types';
import { cartService } from '../api/services/cart.service';

interface CartState {
  items: ICartItem[];
  addToCart: (item: ICartItem) => void;
  removeFromCart: (productId: string) => void;
  incrementQuantity: (productId: string) => void;
  decrementQuantity: (productId: string) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
  fetchCart: () => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addToCart: (item) => {
        set((state) => {
          const itemSize = item.size || 'M';
          const id = item.id || `${item.productId}-${itemSize}`;
          const index = state.items.findIndex((x) => {
            const xSize = x.size || 'M';
            return (x.id === id) || (x.productId === item.productId && xSize === itemSize);
          });
          
          let newItems = [...state.items];
          if (index >= 0) {
            newItems[index] = { ...newItems[index], quantity: newItems[index].quantity + item.quantity };
          } else {
            newItems = [...newItems, { ...item, id, size: itemSize }];
          }
          return { items: newItems };
        });
        cartService.addToCart(item).catch(console.error);
      },
      
      removeFromCart: (id) => {
        const item = get().items.find((x) => x.id === id || x.productId === id);
        set((state) => ({
          items: state.items.filter((x) => x.id !== id && x.productId !== id),
        }));
        if (item) {
          cartService.removeFromCart(item.productId, item.size || 'M').catch(console.error);
        }
      },
      
      incrementQuantity: (id) => {
        const item = get().items.find((x) => x.id === id || x.productId === id);
        set((state) => {
          const index = state.items.findIndex((x) => x.id === id || x.productId === id);
          if (index >= 0) {
            const newItems = [...state.items];
            newItems[index] = { ...newItems[index], quantity: newItems[index].quantity + 1 };
            return { items: newItems };
          }
          return state;
        });
        if (item) {
          cartService.updateQuantity(item.productId, item.size || 'M', item.quantity + 1).catch(console.error);
        }
      },

      decrementQuantity: (id) => {
        const item = get().items.find((x) => x.id === id || x.productId === id);
        set((state) => {
          const index = state.items.findIndex((x) => x.id === id || x.productId === id);
          if (index >= 0) {
            const newItems = [...state.items];
            if (newItems[index].quantity > 1) {
              newItems[index] = { ...newItems[index], quantity: newItems[index].quantity - 1 };
              return { items: newItems };
            }
          }
          return state;
        });
        if (item && item.quantity > 1) {
          cartService.updateQuantity(item.productId, item.size || 'M', item.quantity - 1).catch(console.error);
        }
      },

      
      clearCart: () => {
        set({ items: [] });
        cartService.clearCart().catch(console.error);
      },
      
      getTotalAmount: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
      },

      fetchCart: async () => {
        try {
          const data = await cartService.getCart();
          // Ensure backward compatibility with id property
          const mappedItems = data.items.map((i: any) => ({
            ...i,
            id: `${i.productId}-${i.size || 'M'}`
          }));
          set({ items: mappedItems });
        } catch (error: any) {
          if (error?.response?.status === 401) {
            console.warn("Auth expired while fetching cart. Please log in again.");
          } else {
            console.error("Error fetching cart from backend:", error?.message || error);
          }
        }
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
