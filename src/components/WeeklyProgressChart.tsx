import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { DayLog } from "../types";
import { lastNDays } from "../services/dateUtils";

interface WeeklyProgressChartProps {
  history: DayLog[];
}

const DAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];
const mondayIndex = (date: Date) => (date.getDay() + 6) % 7;

export const WeeklyProgressChart = ({ history }: WeeklyProgressChartProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const last7 = lastNDays(7);
  const byDate = new Map(history.map((h) => [h.date, h]));
  const maxCompleted = Math.max(
    1,
    ...last7.map((d) => byDate.get(d)?.completed ?? 0),
  );

  return (
    <View style={[s.card, { marginTop: 12 }]}>
      <Text style={s.sectionTitle}>PROGRESO ÚLTIMOS 7 DÍAS</Text>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-end",
          height: 120,
        }}
      >
        {last7.map((date) => {
          const log = byDate.get(date);
          const completed = log?.completed ?? 0;
          const ratio = completed / maxCompleted;
          const isToday = date === last7[last7.length - 1];
          const dayLabel = DAY_LABELS[mondayIndex(new Date(date))];

          return (
            <View key={date} style={{ flex: 1, alignItems: "center", gap: 6 }}>
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.black,
                  color: colors.textSecondary,
                }}
              >
                {completed}
              </Text>
              <View
                style={{
                  width: "60%",
                  height: 80,
                  backgroundColor: colors.bgApp,
                  borderRadius: 6,
                  justifyContent: "flex-end",
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    width: "100%",
                    borderRadius: 6,
                    height: `${Math.max(ratio * 100, 4)}%`,
                    backgroundColor: isToday ? colors.accent : colors.primary,
                  }}
                />
              </View>
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.black,
                  color: isToday ? colors.accent : colors.textSecondary,
                }}
              >
                {dayLabel}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};
