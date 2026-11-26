import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight } from "../../constants/theme";
import { useTheme } from "../../hooks/useStyles";
import { DayLog, Habit } from "../../types";
import { HabitIcon } from "../HabitIcon";

interface HeatmapDayBreakdownProps {
  date: string; // YYYY-MM-DD
  log?: DayLog;
  habits: Habit[];
  onPressHabit?: (habitId: string) => void;
}

const isScheduledOnDate = (habit: Habit, isoDate: string): boolean => {
  if (habit.archivedAt) return false;
  const [y, m, d] = isoDate.split("-").map(Number);
  const jsDay = new Date(y, m - 1, d).getDay();
  const isoDay = jsDay === 0 ? 7 : jsDay;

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

export const HeatmapDayBreakdown = ({
  date,
  log,
  habits,
  onPressHabit,
}: HeatmapDayBreakdownProps) => {
  const { colors } = useTheme();

  const completedHabits = habits.filter((h) =>
    (h.completionHistory ?? []).includes(date),
  );
  const completedIds = new Set(completedHabits.map((h) => h.id));

  const missedHabits = habits.filter(
    (h) => !completedIds.has(h.id) && isScheduledOnDate(h, date),
  );

  return (
    <View style={{ gap: 10 }}>
      {/* Resumen superior */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 2,
        }}
      >
        <View
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.successLight,
            borderWidth: 1.5,
            borderColor: colors.successBorder,
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xxs,
              fontWeight: FontWeight.black,
              color: colors.success,
              letterSpacing: 0.5,
            }}
          >
            COMPLETADOS
          </Text>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
            }}
          >
            {log ? `${log.completed}/${log.total}` : completedHabits.length}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.accentLight,
            borderWidth: 1.5,
            borderColor: colors.accent + "40",
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xxs,
              fontWeight: FontWeight.black,
              color: colors.accent,
              letterSpacing: 0.5,
            }}
          >
            XP GANADA
          </Text>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
            }}
          >
            +{log?.xpEarned ?? 0} XP
          </Text>
        </View>
      </View>

      {log?.wasRestDay && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.accentLight,
            borderWidth: 1.5,
            borderColor: colors.accent + "40",
          }}
        >
          <Ionicons name="moon" size={16} color={colors.accent} />
          <Text
            style={{
              fontSize: FontSize.sm,
              fontWeight: FontWeight.bold,
              color: colors.accent,
            }}
          >
            Usaste tu día de descanso en esta fecha
          </Text>
        </View>
      )}

      {completedHabits.length === 0 && missedHabits.length === 0 ? (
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
            name="calendar-clear-outline"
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
            No hubo actividad registrada en este día.
          </Text>
        </View>
      ) : (
        <>
          {completedHabits.length > 0 && (
            <View style={{ gap: 6 }}>
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.black,
                  color: colors.success,
                  letterSpacing: 0.5,
                  marginTop: 4,
                }}
              >
                LOGROS DEL DÍA ({completedHabits.length})
              </Text>
              {completedHabits.map((h) => {
                const card = (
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
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        backgroundColor: colors.successLight,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <HabitIcon habit={h} size={16} color={colors.success} />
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
                        {h.title}
                      </Text>
                      <Text
                        style={{
                          fontSize: FontSize.xs,
                          fontWeight: FontWeight.bold,
                          color: colors.textSecondary,
                        }}
                      >
                        {h.category}
                      </Text>
                    </View>
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.success}
                    />
                  </View>
                );

                return onPressHabit ? (
                  <TouchableOpacity
                    key={h.id}
                    activeOpacity={0.7}
                    onPress={() => onPressHabit(h.id)}
                  >
                    {card}
                  </TouchableOpacity>
                ) : (
                  <View key={h.id}>{card}</View>
                );
              })}
            </View>
          )}

          {missedHabits.length > 0 && (
            <View style={{ gap: 6 }}>
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.black,
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                  marginTop: 4,
                }}
              >
                NO COMPLETADOS ({missedHabits.length})
              </Text>
              {missedHabits.map((h) => {
                const card = (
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
                      opacity: 0.75,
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
                      }}
                    >
                      <HabitIcon
                        habit={h}
                        size={16}
                        color={colors.textSecondary}
                      />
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
                        {h.title}
                      </Text>
                      <Text
                        style={{
                          fontSize: FontSize.xs,
                          fontWeight: FontWeight.bold,
                          color: colors.textSecondary,
                        }}
                      >
                        {h.category}
                      </Text>
                    </View>
                    <Ionicons
                      name="close-circle-outline"
                      size={20}
                      color={colors.textSecondary}
                    />
                  </View>
                );

                return onPressHabit ? (
                  <TouchableOpacity
                    key={h.id}
                    activeOpacity={0.7}
                    onPress={() => onPressHabit(h.id)}
                  >
                    {card}
                  </TouchableOpacity>
                ) : (
                  <View key={h.id}>{card}</View>
                );
              })}
            </View>
          )}
        </>
      )}
    </View>
  );
};
