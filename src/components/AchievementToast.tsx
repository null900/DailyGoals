import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { FontSize, FontWeight, Radius } from "../constants/theme";
import { useTheme } from "../hooks/useStyles";
import { Achievement } from "../types";

interface AchievementToastProps {
  achievement: Achievement;
  onDismiss: () => void;
}

export const AchievementToast = ({
  achievement,
  onDismiss,
}: AchievementToastProps) => {
  const { colors } = useTheme();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(onDismiss, 3000);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [achievement.id, onDismiss]);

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
        gap: 12,
        backgroundColor: colors.primary,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: Radius.md,
        borderBottomWidth: 3,
        borderBottomColor: colors.primaryDark,
        zIndex: 1000,
        shadowColor: colors.shadow,
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
      }}
      pointerEvents="none"
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: "rgba(255,255,255,0.2)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Ionicons name={achievement.icon as any} size={20} color="#FFF" />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: FontSize.xxs + 1,
            fontWeight: FontWeight.black,
            color: "rgba(255,255,255,0.8)",
            letterSpacing: 0.8,
          }}
        >
          ¡LOGRO DESBLOQUEADO!
        </Text>
        <Text
          style={{
            fontSize: FontSize.md,
            fontWeight: FontWeight.heavy,
            color: "#FFF",
            marginTop: 2,
          }}
        >
          {achievement.title}
        </Text>
      </View>
    </Animated.View>
  );
};
