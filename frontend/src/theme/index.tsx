import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useColorScheme } from "react-native";
import { lightTheme } from "./light";
import { darkTheme } from "./dark";
import storage from "@/utils/storage";
import { STORAGE_KEYS } from "@/constants/storage";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  border: string;
  borderFocused: string;
  primary: string;
  primaryLight: string;
  accent: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  info: string;
  infoLight: string;
  skeleton: string;
  overlay: string;
  cardShadow: string;
  statusBar: "dark-content" | "light-content";
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;
  inputBackground: string;
  inputText: string;
  inputPlaceholder: string;
}

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: lightTheme,
  mode: "system",
  isDark: false,
  setMode: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    (async () => {
      const savedMode = await storage.get<ThemeMode>(STORAGE_KEYS.THEME_MODE);
      if (savedMode && ["light", "dark", "system"].includes(savedMode)) {
        setModeState(savedMode);
      }
      setIsInitialized(true);
    })();
  }, []);

  const setMode = useCallback(async (newMode: ThemeMode) => {
    setModeState(newMode);
    await storage.set(STORAGE_KEYS.THEME_MODE, newMode);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextMode = mode === "dark" ? "light" : "dark";
    setMode(nextMode);
  }, [mode, setMode]);

  const isDark = useMemo(() => {
    if (mode === "system") {
      return systemColorScheme === "dark";
    }
    return mode === "dark";
  }, [mode, systemColorScheme]);

  const colors = useMemo(() => (isDark ? darkTheme : lightTheme), [isDark]);

  const value = useMemo(
    () => ({ colors, mode, isDark, setMode, toggleTheme }),
    [colors, mode, isDark, setMode, toggleTheme]
  );

  if (!isInitialized) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeContext must be used within a ThemeProvider");
  }
  return context;
}

export { lightTheme, darkTheme };
