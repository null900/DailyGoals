import { useColorScheme } from "react-native";
import { DARK_COLORS, LIGHT_COLORS, ThemeColors } from "../constants/theme";
import { ThemePreference } from "../types";

export const useAppTheme = (
  preference: ThemePreference = "system",
): {
  colors: ThemeColors;
  isDark: boolean;
} => {
  const systemScheme = useColorScheme();

  const isDark =
    preference === "dark" ||
    (preference === "system" && systemScheme === "dark");

  return {
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
    isDark,
  };
};
