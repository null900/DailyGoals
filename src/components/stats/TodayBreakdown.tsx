import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight } from "../../constants/theme";
import { useTheme } from "../../hooks/useStyles";
import { Habit } from "../../types";
import { HabitIcon } from "../HabitIcon";

interface TodayBreakdownProps {
  habits: Habit[];
  onPressHabit?: (habitId: string) => void;
}

export const TodayBreakdown = ({
  habits,
  onPressHabit,
}: TodayBreakdownProps) => {
  const { colors } = useTheme();

  const pending = habits.filter((h) => !h.completed);
  const done = habits.filter((h) => h.completed);
  const ordered = [...pending, ...done];

  if (ordered.length === 0) {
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
          name="calendar-outline"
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
          No tienes hábitos programados para hoy.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      {/* Resumen */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 4,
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
            {done.length}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.warningLight,
            borderWidth: 1.5,
            borderColor: colors.warning + "40",
          }}
        >
          <Text
            style={{
              fontSize: FontSize.xxs,
              fontWeight: FontWeight.black,
              color: colors.warning,
              letterSpacing: 0.5,
            }}
          >
            PENDIENTES
          </Text>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
            }}
          >
            {pending.length}
          </Text>
        </View>
      </View>

      {/* Lista */}
      {ordered.map((h) => {
        const isDone = h.completed;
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
              opacity: isDone ? 0.75 : 1,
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
                flexShrink: 0,
              }}
            >
              <HabitIcon
                habit={h}
                size={18}
                color={isDone ? colors.success : colors.primary}
              />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: FontSize.md,
                  fontWeight: FontWeight.heavy,
                  color: colors.textPrimary,
                  textDecorationLine: isDone ? "line-through" : "none",
                }}
              >
                {h.title}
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
                {h.category}
                {h.type === "counter" && ` · ${h.current ?? 0}/${h.goal ?? 0}`}
                {h.type === "timer" &&
                  ` · ${Math.round(((h.totalSeconds ?? 0) - (h.secondsLeft ?? 0)) / 60)}/${Math.round((h.totalSeconds ?? 0) / 60)} min`}
              </Text>
            </View>
            <Ionicons
              name={isDone ? "checkmark-circle" : "ellipse-outline"}
              size={22}
              color={isDone ? colors.success : colors.textSecondary}
            />
          </View>
        );

        if (!onPressHabit) {
          return <View key={h.id}>{row}</View>;
        }
        return (
          <TouchableOpacity
            key={h.id}
            activeOpacity={0.7}
            onPress={() => onPressHabit(h.id)}
          >
            {row}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
