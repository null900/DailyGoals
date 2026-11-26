import { StatusBar } from "expo-status-bar";
import { useTheme } from "../hooks/useStyles";

export const ThemedStatusBar = () => {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? "light" : "dark"} />;
};
