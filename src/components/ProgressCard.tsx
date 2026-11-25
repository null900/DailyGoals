import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";

interface ProgressCardProps {
  completed: number;
  total: number;
}

export const ProgressCard = ({ completed, total }: ProgressCardProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <View style={s.cardNoMargin}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Text style={s.sectionTitle}>
          <Ionicons name="stats-chart" size={13} color={colors.primary} />{" "}
          PROGRESO DEL DÍA
        </Text>
        <Text
          style={{
            fontSize: FontSize.lg,
            fontWeight: FontWeight.heavy,
            color: colors.primary,
          }}
        >
          {percentage}%
        </Text>
      </View>
      <View
        style={{
          height: 12,
          backgroundColor: colors.primaryLight,
          borderRadius: 999,
          overflow: "hidden",
          marginBottom: 10,
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${percentage}%`,
            backgroundColor: colors.primary,
            borderRadius: 999,
          }}
        />
      </View>
      <Text style={s.subtitle}>
        {percentage === 100
          ? "🎉 ¡Increíble! Has completado todas tus metas hoy."
          : `Llevas ${completed} de ${total} hábitos completados.`}
      </Text>
    </View>
  );
};
