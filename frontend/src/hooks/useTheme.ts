import { useThemeContext } from '../theme';

export const useTheme = () => {
  const { colors, mode, isDark, setMode, toggleTheme } = useThemeContext();
  return { colors, mode, isDark, setMode, toggleTheme };
};

export default useTheme;
