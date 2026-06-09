import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SearchState {
  recentSearches: string[];
  addSearch: (query: string) => void;
  removeSearch: (query: string) => void;
  clearSearches: () => void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      recentSearches: [],
      addSearch: (query) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        const current = get().recentSearches;
        const filtered = current.filter(item => item.toLowerCase() !== trimmed.toLowerCase());
        set({ recentSearches: [trimmed, ...filtered].slice(0, 10) }); // Keep last 10
      },
      removeSearch: (query) => {
        set({ recentSearches: get().recentSearches.filter(item => item !== query) });
      },
      clearSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: 'search-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
