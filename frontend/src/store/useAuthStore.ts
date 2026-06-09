import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IUser, ITokens } from '../types/auth.types';

interface AuthState {
  user: IUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  setCredentials: (user: IUser, tokens: ITokens) => void;
  setUser: (user: IUser) => void;
  clearCredentials: () => void;
  setInitialized: (initialized: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: false,
      
      setCredentials: (user, tokens) => set({
        user,
        accessToken: tokens.accessToken,
        isAuthenticated: true,
        isInitialized: true,
      }),
      
      setUser: (user) => set({ user }),
      
      clearCredentials: () => set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitialized: true,
      }),
      
      setInitialized: (initialized) => set({ isInitialized: initialized }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken, isAuthenticated: state.isAuthenticated }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setInitialized(true);
        }
      },
    }
  )
);
