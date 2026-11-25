import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import {
  getHabitColor,
  getHabitColorHex,
  getHabitColorLight,
} from "../constants/habitCustomization";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Habit } from "../types";
import { UiIcon } from "./UiIcon";

interface CounterViewProps {
  habit: Habit;
  onIncrement: () => void;
  onDecrement: () => void;
  onComplete: () => void;
  onClose: () => void;
}

export const CounterView = ({
  habit,
  onIncrement,
  onDecrement,
  onComplete,
  onClose,
}: CounterViewProps) => {
  const s = useStyles();
  const { colors, isDark } = useTheme();

  const habitColor = getHabitColorHex(habit.color, isDark);
  const habitColorLight = getHabitColorLight(habit.color, isDark);
  const habitColorDark = getHabitColor(habit.color, isDark).hexDark;

  const goal = habit.goal ?? 100;
  const step = habit.step ?? 1;
  const current = habit.current ?? 0;
  const unit = habit.unit ?? "";
  const percentage = Math.min(100, Math.round((current / goal) * 100));
  const isDone = current >= goal || habit.completed;

  // Anillo grande
  const size = 260;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (circumference * percentage) / 100;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgApp }}>
      {/* HEADER */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          marginTop: 8,
        }}
      >
        <TouchableOpacity
          onPress={onClose}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: colors.surface,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 2,
            borderColor: colors.border,
          }}
        >
          <UiIcon name="close" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: 11,
            fontWeight: "800",
            color: colors.textSecondary,
            letterSpacing: 1.2,
            textTransform: "uppercase",
          }}
        >
          {habit.category}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      {/* TÍTULO */}
      <Text
        style={{
          fontSize: 24,
          fontWeight: "900",
          color: colors.textPrimary,
          textAlign: "center",
          marginTop: 24,
          paddingHorizontal: 24,
        }}
        numberOfLines={2}
      >
        {habit.title}
      </Text>
      <Text
        style={{
          fontSize: 13,
          fontWeight: "600",
          color: colors.textSecondary,
          textAlign: "center",
          marginTop: 6,
          paddingHorizontal: 24,
        }}
      >
        {isDone
          ? "¡Completado! 🎉"
          : current === 0
            ? `Empieza a sumar ${unit}`
            : `Llevas ${current} de ${goal} ${unit}`}
      </Text>

      {/* CÍRCULO DE PROGRESO */}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
        }}
      >
        <Svg width={size} height={size}>
          <Circle
            cx={cx}
            cy={cy}
            r={radius}
            stroke={colors.border}
            strokeWidth={stroke}
            fill="transparent"
          />
          <Circle
            cx={cx}
            cy={cy}
            r={radius}
            stroke={isDone ? colors.success : habitColor}
            strokeWidth={stroke}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </Svg>

        <View
          style={{
            position: "absolute",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontSize: 64,
              fontWeight: "900",
              color: colors.textPrimary,
              lineHeight: 68,
              fontVariant: ["tabular-nums"],
            }}
          >
            {current}
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: colors.textSecondary,
              marginTop: 2,
            }}
          >
            de {goal} {unit}
          </Text>
          <View
            style={{
              marginTop: 10,
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 999,
              backgroundColor: isDone ? colors.successLight : habitColorLight,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "900",
                color: isDone ? colors.success : habitColor,
                letterSpacing: 0.3,
              }}
            >
              {percentage}%
            </Text>
          </View>
        </View>
      </View>

      {/* CONTROLES */}
      {isDone ? (
        <TouchableOpacity
          onPress={onComplete}
          style={{
            marginHorizontal: 24,
            marginBottom: 32,
            paddingVertical: 16,
            borderRadius: 16,
            backgroundColor: colors.success,
            borderBottomWidth: 5,
            borderBottomColor: colors.successDark,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <UiIcon name="check" size={22} color="#FFF" />
          <Text style={{ color: "#FFF", fontWeight: "900", fontSize: 16 }}>
            Reclamar recompensa · +{habit.xpReward} XP
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={{ paddingHorizontal: 24, paddingBottom: 32 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <TouchableOpacity
              onPress={onDecrement}
              disabled={current === 0}
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                backgroundColor: colors.surface,
                borderWidth: 2,
                borderColor: colors.border,
                borderBottomWidth: 4,
                borderBottomColor: colors.borderDark,
                justifyContent: "center",
                alignItems: "center",
                opacity: current === 0 ? 0.4 : 1,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "900",
                  color: colors.textPrimary,
                }}
              >
                −{step}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onIncrement}
              activeOpacity={0.85}
              style={{
                flex: 1,
                height: 64,
                borderRadius: 20,
                backgroundColor: habitColor,
                borderBottomWidth: 5,
                borderBottomColor: habitColorDark,
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: 8,
                shadowColor: habitColor,
                shadowOpacity: 0.3,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
                elevation: 4,
              }}
            >
              <UiIcon name="plus" size={24} color="#FFF" />
              <Text
                style={{
                  color: "#FFF",
                  fontWeight: "900",
                  fontSize: 18,
                }}
              >
                {step} {unit}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={onComplete}
            style={{
              paddingVertical: 12,
              borderRadius: 12,
              alignItems: "center",
              backgroundColor: colors.bgApp,
              borderWidth: 1.5,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: colors.textSecondary,
              }}
            >
              Completar de todas formas
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};
