import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight } from "../../constants/theme";
import { useTheme } from "../../hooks/useStyles";
import { lastNDays } from "../../services/dateUtils";
import { Habit } from "../../types";
import { HabitIcon } from "../HabitIcon";

interface HabitsBreakdownProps {
  habits: Habit[];
  onPressHabit?: (habitId: string) => void;
}

const DAY_SHORT = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const formatSchedule = (h: Habit): string => {
  if (h.schedule === "once")
    return h.specificDate ? `Una vez (${h.specificDate})` : "Una vez";
  if (h.schedule === "times_per_week")
    return `${h.targetPerWeek ?? 1}x por semana`;
  const days = h.customDays ?? [];
  if (days.length === 7) return "Todos los días";
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) {
    return "Lun – Vie";
  }
  if (days.length === 2 && days.includes(6) && days.includes(7)) {
    return "Fines de semana";
  }
  return days
    .slice()
    .sort((a, b) => a - b)
    .map((d) => DAY_SHORT[d - 1])
    .join(", ");
};

export const HabitsBreakdown = ({
  habits,
  onPressHabit,
}: HabitsBreakdownProps) => {
  const { colors } = useTheme();
  const last28Set = new Set(lastNDays(28));

  const activeHabits = habits.filter((h) => !h.archivedAt);
  const archivedCount = habits.length - activeHabits.length;

  const sorted = [...activeHabits].sort((a, b) => {
    const countA = (a.completionHistory ?? []).filter((d) =>
      last28Set.has(d),
    ).length;
    const countB = (b.completionHistory ?? []).filter((d) =>
      last28Set.has(d),
    ).length;
    return countB - countA;
  });

  if (sorted.length === 0) {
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
        <Ionicons name="list-outline" size={28} color={colors.textSecondary} />
        <Text
          style={{
            fontSize: FontSize.md,
            fontWeight: FontWeight.bold,
            color: colors.textSecondary,
            marginTop: 8,
            textAlign: "center",
          }}
        >
          Aún no tienes hábitos activos registrados.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 4 }}>
        <View
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.primaryLight,
            borderWidth: 1.5,
            borderColor: colors.primary + "40",
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xxs,
              fontWeight: FontWeight.black,
              color: colors.primary,
              letterSpacing: 0.5,
            }}
          >
            ACTIVOS
          </Text>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
            }}
          >
            {activeHabits.length}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.surface,
            borderWidth: 1.5,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xxs,
              fontWeight: FontWeight.black,
              color: colors.textSecondary,
              letterSpacing: 0.5,
            }}
          >
            ARCHIVADOS
          </Text>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
            }}
          >
            {archivedCount}
          </Text>
        </View>
      </View>

      {sorted.map((habit) => {
        const completions28 = (habit.completionHistory ?? []).filter((d) =>
          last28Set.has(d),
        ).length;

        const row = (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              padding: 12,
              borderRadius: 12,
              backgroundColor: colors.surface,
              borderWidth: 1.5,
              borderColor: colors.border,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: colors.bgApp,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1.5,
                borderColor: colors.border,
              }}
            >
              <HabitIcon habit={habit} size={18} color={colors.primary} />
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
                  marginTop: 1,
                }}
              >
                {habit.category} · {formatSchedule(habit)}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontSize: FontSize.base,
                  fontWeight: FontWeight.heavy,
                  color:
                    completions28 > 0 ? colors.success : colors.textSecondary,
                }}
              >
                {completions28}d
              </Text>
              <Text
                style={{
                  fontSize: FontSize.xxs,
                  fontWeight: FontWeight.bold,
                  color: colors.textSecondary,
                }}
              >
                en 28d
              </Text>
            </View>
          </View>
        );

        if (!onPressHabit) return <View key={habit.id}>{row}</View>;

        return (
          <TouchableOpacity
            key={habit.id}
            activeOpacity={0.7}
            onPress={() => onPressHabit(habit.id)}
          >
            {row}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
