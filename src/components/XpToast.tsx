import { Ionicons } from "@expo/vector-icons";
import { Text } from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { FontSize, FontWeight } from "../constants/theme";
import { useTheme } from "../hooks/useStyles";

interface XpToastProps {
  amount: number;
}

export const XpToast = ({ amount }: XpToastProps) => {
  const { colors } = useTheme();

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutUp.duration(220)}
      style={{
        position: "absolute",
        top: 100,
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: colors.accent,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 999,
        borderBottomWidth: 3,
        borderBottomColor: colors.accentDark,
        zIndex: 999,
        shadowColor: colors.shadow,
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
      }}
      pointerEvents="none"
    >
      <Ionicons name="flash" size={16} color="#FFF" />
      <Text
        style={{
          color: "#FFF",
          fontWeight: FontWeight.heavy,
          fontSize: FontSize.md,
        }}
      >
        +{amount} XP
      </Text>
    </Animated.View>
  );
};
