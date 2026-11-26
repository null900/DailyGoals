import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { lastNDays } from "../services/dateUtils";
import { DayLog } from "../types";

interface WeeklyStreakProps {
  history: DayLog[];
  onPressDay?: (date: string, log?: DayLog) => void;
  selectedDate?: string;
}

const DAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];
const mondayIndex = (date: Date) => (date.getDay() + 6) % 7;

export const WeeklyStreak = ({
  history,
  onPressDay,
  selectedDate,
}: WeeklyStreakProps) => {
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
          const isSelected = selectedDate === item.date;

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

          const content = (
            <>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: bg,
                  borderColor: isSelected ? colors.accent : border,
                  borderWidth: isSelected ? 3 : today ? 3 : 2,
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
                  color: isSelected
                    ? colors.accent
                    : today
                      ? colors.primary
                      : colors.textSecondary,
                }}
              >
                {item.label}
              </Text>
            </>
          );

          if (!onPressDay) {
            return (
              <View key={item.date} style={{ alignItems: "center", gap: 6 }}>
                {content}
              </View>
            );
          }

          return (
            <TouchableOpacity
              key={item.date}
              activeOpacity={0.7}
              onPress={() => onPressDay(item.date, item.log)}
              style={{ alignItems: "center", gap: 6 }}
            >
              {content}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
