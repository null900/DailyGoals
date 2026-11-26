import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight } from "../../constants/theme";
import { useTheme } from "../../hooks/useStyles";
import { lastNDays } from "../../services/dateUtils";
import { DayLog, Habit } from "../../types";
import { HabitIcon } from "../HabitIcon";

interface DayOfWeekBreakdownProps {
  dayIndex: number; // 0 = Lunes ... 6 = Domingo (mismo índice que stats.bestDay.index)
  habits: Habit[];
  history: DayLog[];
  mode?: "best" | "worst";
  onPressHabit?: (habitId: string) => void;
}

const isScheduledOnDate = (
  habit: Habit,
  isoDate: string,
  isoDay: number, // 1 = Lunes ... 7 = Domingo
): boolean => {
  if (habit.archivedAt) return false;
  switch (habit.schedule) {
    case "daily":
    case "times_per_week":
      return true;
    case "weekdays":
      return isoDay >= 1 && isoDay <= 5;
    case "weekends":
      return isoDay === 6 || isoDay === 7;
    case "custom":
      return (habit.customDays ?? []).includes(isoDay);
    case "once":
      return habit.specificDate === isoDate;
    default:
      return true;
  }
};

export const DayOfWeekBreakdown = ({
  dayIndex,
  habits,
  history,
  mode = "best",
  onPressHabit,
}: DayOfWeekBreakdownProps) => {
  const { colors } = useTheme();

  const byDate = new Map(history.map((h) => [h.date, h]));
  const isoDay = dayIndex + 1; // 0..6 -> 1..7

  // Solo contamos los días dentro de los últimos 28 días que coinciden con este día
  // de la semana Y tienen actividad registrada en history (igual que stats.bestDay)
  const matchingDates = lastNDays(28).filter((iso) => {
    const log = byDate.get(iso);
    if (!log || log.total === 0 || log.wasRestDay) return false;
    const [y, m, d] = iso.split("-").map(Number);
    const dow = (new Date(y, m - 1, d).getDay() + 6) % 7; // lunes = 0
    return dow === dayIndex;
  });

  const rows = habits
    .filter((h) => !h.archivedAt)
    .map((habit) => {
      const completedSet = new Set(habit.completionHistory ?? []);
      if (habit.lastCompletedDate) {
        completedSet.add(habit.lastCompletedDate);
      }

      let opportunities = 0;
      let completed = 0;

      for (const iso of matchingDates) {
        if (isScheduledOnDate(habit, iso, isoDay)) {
          opportunities += 1;
          if (completedSet.has(iso)) {
            completed += 1;
          }
        }
      }

      const ratio = opportunities > 0 ? completed / opportunities : -1;
      return {
        habit,
        completed,
        opportunities,
        ratio,
      };
    })
    .filter((item) => item.opportunities > 0)
    .sort((a, b) => (mode === "worst" ? a.ratio - b.ratio : b.ratio - a.ratio));

  if (matchingDates.length === 0 || rows.length === 0) {
    return (
      <View
        style={{
          padding: 20,
          alignItems: "center",
          backgroundColor: colors.surface,
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: colors.border,
        }}
      >
        <Ionicons
          name="analytics-outline"
          size={28}
          color={colors.textSecondary}
        />
        <Text
          style={{
            fontSize: FontSize.md,
            fontWeight: FontWeight.bold,
            color: colors.textSecondary,
            marginTop: 8,
            textAlign: "center",
          }}
        >
          No hay registros de este día en los últimos 28 días.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      <Text
        style={{
          fontSize: FontSize.xs,
          fontWeight: FontWeight.bold,
          color: colors.textSecondary,
          marginBottom: 4,
        }}
      >
        {matchingDates.length === 1
          ? "Basado en 1 día registrado (últimos 28 días)"
          : `Basado en ${matchingDates.length} días registrados (últimos 28 días)`}
      </Text>

      {rows.map(({ habit, completed, opportunities, ratio }) => {
        const pct = Math.round(ratio * 100);
        const isPerfect = ratio >= 1;
        const isZero = completed === 0;
        const statusColor = isPerfect
          ? colors.success
          : isZero
            ? colors.danger
            : colors.primary;

        const card = (
          <View
            style={{
              padding: 12,
              borderRadius: 12,
              backgroundColor: colors.surface,
              borderWidth: 1.5,
              borderColor: colors.border,
              gap: 8,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: colors.bgApp,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1.5,
                  borderColor: colors.border,
                }}
              >
                <HabitIcon habit={habit} size={16} color={statusColor} />
              </View>

              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: FontSize.md,
                    fontWeight: FontWeight.heavy,
                    color: colors.textPrimary,
                  }}
                >
                  {habit.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: FontSize.xs,
                    fontWeight: FontWeight.bold,
                    color: colors.textSecondary,
                  }}
                >
                  {habit.category} · {completed} de {opportunities}{" "}
                  {opportunities === 1 ? "vez" : "veces"}
                </Text>
              </View>

              <Text
                style={{
                  fontSize: FontSize.base,
                  fontWeight: FontWeight.heavy,
                  color: statusColor,
                }}
              >
                {pct}%
              </Text>
            </View>

            {/* Barra de progreso */}
            <View
              style={{
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.bgApp,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  backgroundColor: statusColor,
                }}
              />
            </View>
          </View>
        );

        if (!onPressHabit) {
          return <View key={habit.id}>{card}</View>;
        }

        return (
          <TouchableOpacity
            key={habit.id}
            activeOpacity={0.7}
            onPress={() => onPressHabit(habit.id)}
          >
            {card}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
