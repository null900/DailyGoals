import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { DayLog } from "../types";
import { lastNDays } from "../services/dateUtils";

interface WeeklyStreakProps {
  history: DayLog[];
}

const DAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];
const mondayIndex = (date: Date) => (date.getDay() + 6) % 7;

export const WeeklyStreak = ({ history }: WeeklyStreakProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const last7 = lastNDays(7);
  const byDate = new Map(history.map((h) => [h.date, h]));

  const ordered: { date: string; log?: DayLog; label: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const date = last7[i];
    ordered.push({
      date,
      log: byDate.get(date),
      label: DAY_LABELS[mondayIndex(new Date(date))],
    });
  }

  return (
    <View style={[s.card, { marginBottom: 12 }]}>
      <Text style={s.sectionTitle}>ESTA SEMANA</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {ordered.map((item) => {
          const ratio = item.log
            ? item.log.completed / Math.max(item.log.total, 1)
            : 0;
          const done = ratio >= 1;
          const partial = ratio > 0 && ratio < 1;
          const isRest = item.log?.wasRestDay === true;
          const today = item.date === last7[6];

          const bg = isRest
            ? colors.accentLight
            : done
              ? colors.success
              : partial
                ? colors.primaryLight
                : colors.bgApp;

          const border = isRest
            ? colors.accent
            : done
              ? colors.successDark
              : partial
                ? colors.primary
                : today
                  ? colors.primary
                  : colors.border;

          return (
            <View key={item.date} style={{ alignItems: "center", gap: 6 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: bg,
                  borderColor: border,
                  borderWidth: today ? 3 : 2,
                }}
              >
                {isRest ? (
                  <Text
                    style={{
                      color: colors.accent,
                      fontWeight: FontWeight.heavy,
                      fontSize: FontSize.md,
                    }}
                  >
                    ☾
                  </Text>
                ) : done ? (
                  <Text
                    style={{
                      color: "#FFF",
                      fontWeight: FontWeight.heavy,
                      fontSize: FontSize.md,
                    }}
                  >
                    ✓
                  </Text>
                ) : (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: partial ? colors.primary : colors.border,
                    }}
                  />
                )}
              </View>
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.black,
                  color: today ? colors.primary : colors.textSecondary,
                }}
              >
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};
