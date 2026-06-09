import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MapThemeType } from '../constants/mapThemes';

interface MapSettingsState {
  currentTheme: MapThemeType;
  setMapTheme: (theme: MapThemeType) => void;
}

export const useMapSettings = create<MapSettingsState>()(
  persist(
    (set) => ({
      currentTheme: 'black_and_white',
      setMapTheme: (theme) => set({ currentTheme: theme }),
    }),
    {
      name: 'map-settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
