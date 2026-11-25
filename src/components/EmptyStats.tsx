import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useTheme } from "../hooks/useStyles";

export const EmptyStats = () => {
  const { colors } = useTheme();

  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: 60,
        paddingHorizontal: 24,
        gap: 12,
      }}
    >
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 24,
          backgroundColor: colors.primaryLight,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <Ionicons name="stats-chart" size={40} color={colors.primary} />
      </View>
      <Text
        style={{
          fontSize: FontSize.lg,
          fontWeight: FontWeight.heavy,
          color: colors.textPrimary,
          textAlign: "center",
        }}
      >
        Aún no hay datos
      </Text>
      <Text
        style={{
          fontSize: FontSize.md,
          fontWeight: FontWeight.medium,
          color: colors.textSecondary,
          textAlign: "center",
          lineHeight: 20,
        }}
      >
        Completa tu primer hábito para empezar a ver tu progreso, racha y logros
        aquí.
      </Text>
    </View>
  );
};
