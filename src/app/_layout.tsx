import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemedStatusBar } from "../components/ThemedStatusBar";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ThemePreference } from "../types";

const STORAGE_KEY = "@dailygoals_user";

export default function RootLayout() {
  const [preference, setPreference] = useState<ThemePreference>("system");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.themePreference) setPreference(parsed.themePreference);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <ThemeProvider preference={preference}>
      <SafeAreaProvider>
        <ThemedStatusBar />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
        </Stack>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
