import { createContext, ReactNode, useContext } from "react";
import { useColorScheme } from "react-native";
import {
  LIGHT_COLORS,
  THEME_META,
  THEME_PALETTES,
  ThemeColors,
} from "../constants/theme";
import { ThemePreference } from "../types";

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: LIGHT_COLORS,
  isDark: false,
  preference: "system",
});

interface ThemeProviderProps {
  preference: ThemePreference;
  children: ReactNode;
}

export const ThemeProvider = ({ preference, children }: ThemeProviderProps) => {
  const systemScheme = useColorScheme();

  // Resolver `system` a light/dark según el SO.
  const resolvedKey: keyof typeof THEME_PALETTES =
    preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference;

  const colors = THEME_PALETTES[resolvedKey] ?? LIGHT_COLORS;
  const isDark = THEME_META.find((t) => t.key === resolvedKey)?.isDark ?? false;

  return (
    <ThemeContext.Provider value={{ colors, isDark, preference }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
