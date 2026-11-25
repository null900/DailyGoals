import { createContext, ReactNode, useContext } from "react";
import { useColorScheme } from "react-native";
import { DARK_COLORS, LIGHT_COLORS, ThemeColors } from "../constants/theme";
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

  const isDark =
    preference === "dark" ||
    (preference === "system" && systemScheme === "dark");

  return (
    <ThemeContext.Provider
      value={{
        colors: isDark ? DARK_COLORS : LIGHT_COLORS,
        isDark,
        preference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
