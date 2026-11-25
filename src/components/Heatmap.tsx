import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useTheme } from "../hooks/useStyles";
import { DayLog } from "../types";
import { lastNDays } from "../services/dateUtils";

interface HeatmapProps {
  history: DayLog[];
  days?: number;
}

export const Heatmap = ({ history, days = 28 }: HeatmapProps) => {
  const { colors } = useTheme();
  const dates = lastNDays(days);
  const byDate = new Map(history.map((h) => [h.date, h]));

  const colorFor = (log?: DayLog) => {
    if (!log || log.total === 0) return colors.heat0;
    const ratio = log.completed / log.total;
    if (ratio === 0) return colors.heat0;
    if (ratio < 0.34) return colors.heat1;
    if (ratio < 0.67) return colors.heat2;
    if (ratio < 1) return colors.heat3;
    return colors.heat4;
  };

  return (
    <View>
      <Text
        style={{
          fontSize: FontSize.sm,
          fontWeight: FontWeight.black,
          color: colors.textSecondary,
          letterSpacing: 0.8,
          marginBottom: 10,
        }}
      >
        CONSISTENCIA (últimos {days} días)
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {dates.map((d) => (
          <View
            key={d}
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              backgroundColor: colorFor(byDate.get(d)),
            }}
          />
        ))}
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          marginTop: 10,
          justifyContent: "flex-end",
        }}
      >
        <Text
          style={{
            fontSize: FontSize.xs,
            fontWeight: FontWeight.bold,
            color: colors.textSecondary,
          }}
        >
          Menos
        </Text>
        {[
          colors.heat0,
          colors.heat1,
          colors.heat2,
          colors.heat3,
          colors.heat4,
        ].map((c) => (
          <View
            key={c}
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              backgroundColor: c,
            }}
          />
        ))}
        <Text
          style={{
            fontSize: FontSize.xs,
            fontWeight: FontWeight.bold,
            color: colors.textSecondary,
          }}
        >
          Más
        </Text>
      </View>
    </View>
  );
};
