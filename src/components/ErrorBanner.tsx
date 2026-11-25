import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Text } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { FontSize, FontWeight, Radius } from "../constants/theme";
import { useTheme } from "../hooks/useStyles";

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export const ErrorBanner = ({ message, onDismiss }: ErrorBannerProps) => {
  const { colors } = useTheme();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(onDismiss, 4000);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [message, onDismiss]);

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(220)}
      style={{
        position: "absolute",
        top: 60,
        left: 16,
        right: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: colors.danger,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: Radius.md,
        borderBottomWidth: 3,
        borderBottomColor: colors.dangerDark,
        zIndex: 1000,
        shadowColor: colors.shadow,
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
      }}
      pointerEvents="none"
    >
      <Ionicons name="warning" size={18} color="#FFF" />
      <Text
        style={{
          flex: 1,
          color: "#FFF",
          fontWeight: FontWeight.bold,
          fontSize: FontSize.md,
        }}
        numberOfLines={2}
      >
        {message}
      </Text>
    </Animated.View>
  );
};
