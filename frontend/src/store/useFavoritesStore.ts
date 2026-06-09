import { create } from 'zustand';
import { IWishlistItem } from '../types/product.types';
import wishlistService from '../api/services/wishlist.service';
import { logger } from '../utils/logger';

interface FavoritesState {
  items: IWishlistItem[];
  isLoading: boolean;

  /** Fetch wishlist from backend (call after login) */
  fetchWishlist: () => Promise<void>;

  /** Toggle product in wishlist via backend API */
  toggleWishlist: (item: IWishlistItem) => void;

  /** Check if product is in wishlist */
  isInWishlist: (productId: string) => boolean;

  /** Clear wishlist */
  clearWishlist: () => void;
}

export const useFavoritesStore = create<FavoritesState>()((set, get) => ({
  items: [],
  isLoading: false,

  fetchWishlist: async () => {
    try {
      set({ isLoading: true });
      const response = await wishlistService.getWishlist();
      set({ items: response.data || [], isLoading: false });
    } catch (error) {
      logger.error('[FavoritesStore] Failed to fetch wishlist:', error);
      set({ isLoading: false });
    }
  },

  toggleWishlist: async (item) => {
    // Optimistic UI update
    const currentItems = get().items;
    const exists = currentItems.some((x) => x.productId === item.productId);

    if (exists) {
      set({ items: currentItems.filter((x) => x.productId !== item.productId) });
    } else {
      set({ items: [...currentItems, item] });
    }

    try {
      const response = await wishlistService.toggleItem({
        productId: item.productId,
        name: item.name,
        price: item.price,
        thumbnail: item.thumbnail,
      });
      // Sync with server response
      set({ items: response.data.items || [] });
    } catch (error) {
      // Revert on failure
      logger.error('[FavoritesStore] Toggle failed, reverting:', error);
      set({ items: currentItems });
    }
  },

  isInWishlist: (productId) => {
    return get().items.some((item) => item.productId === productId);
  },

  clearWishlist: () => set({ items: [] }),
}));

