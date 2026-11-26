import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { DayLog, Habit } from "../types";
import { WeeklyStreak } from "./WeeklyStreak";

interface Stats {
  thisWeek: { completed: number; total: number; ratio: number };
  lastWeek: { completed: number; total: number; ratio: number };
  weekDelta: number;
  bestDay: { index: number; name: string; ratio: number };
  worstDay: { index: number; name: string; ratio: number };
  mostConsistent: { habit: Habit; count: number } | null;
  leastConsistent: { habit: Habit; count: number } | null;
  thisWeekDays: string[];
  lastWeekDays: string[];
}

interface WeeklySummaryCardProps {
  stats: Stats;
  history: DayLog[];
  onPressHabit?: (habitId: string) => void;
  onPressSummary?: () => void;
  onPressDayOfWeek?: (
    day: { index: number; name: string; ratio: number },
    mode: "best" | "worst",
  ) => void;
}

const formatPct = (ratio: number) => `${Math.round(ratio * 100)}%`;

const formatDateShort = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  return `${d} ${months[m - 1]}`;
};

export const WeeklySummaryCard = ({
  stats,
  history,
  onPressHabit,
  onPressSummary,
  onPressDayOfWeek,
}: WeeklySummaryCardProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<DayLog | undefined>(undefined);

  const deltaUp = stats.weekDelta > 0;
  const deltaDown = stats.weekDelta < 0;
  const deltaColor = deltaUp
    ? colors.success
    : deltaDown
      ? colors.danger
      : colors.textSecondary;
  const deltaIcon = deltaUp
    ? "trending-up"
    : deltaDown
      ? "trending-down"
      : "remove";

  const showMost = stats.mostConsistent && stats.mostConsistent.count > 0;
  const showLeast =
    stats.leastConsistent &&
    stats.leastConsistent.count > 0 &&
    (!stats.mostConsistent ||
      stats.leastConsistent.habit.id !== stats.mostConsistent.habit.id);

  const handlePressDay = (date: string, log?: DayLog) => {
    if (selectedDay === date) {
      setSelectedDay(null);
      setSelectedLog(undefined);
      return;
    }
    setSelectedDay(date);
    setSelectedLog(log);
  };

  return (
    <View style={[s.card, { marginBottom: 12 }]}>
      <Text style={s.sectionTitle}>¿CÓMO VOY ESTA SEMANA?</Text>

      {/* Resumen semanal */}
      <TouchableOpacity
        disabled={!onPressSummary}
        activeOpacity={0.7}
        onPress={onPressSummary}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
            }}
          >
            {stats.thisWeek.completed}/{stats.thisWeek.total}
          </Text>
          <Text
            style={{
              fontSize: FontSize.sm,
              fontWeight: FontWeight.bold,
              color: colors.textSecondary,
              marginTop: 2,
            }}
          >
            completados · {formatPct(stats.thisWeek.ratio)}
          </Text>
        </View>
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: 6,
          }}
        >
          <Ionicons name={deltaIcon as any} size={20} color={deltaColor} />
          <Text
            style={{
              fontSize: FontSize.base,
              fontWeight: FontWeight.heavy,
              color: deltaColor,
            }}
          >
            {deltaUp ? "+" : ""}
            {Math.round(stats.weekDelta * 100)}%
          </Text>
          <Text
            style={{
              fontSize: FontSize.xs,
              fontWeight: FontWeight.bold,
              color: colors.textSecondary,
              marginLeft: 2,
            }}
          >
            vs. semana pasada
          </Text>
          {onPressSummary && (
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
              style={{ marginLeft: 2 }}
            />
          )}
        </View>
      </TouchableOpacity>

      {/* Tira de la semana */}
      <WeeklyStreak
        history={history}
        onPressDay={handlePressDay}
        selectedDate={selectedDay ?? undefined}
      />

      {/* Detalle del día seleccionado */}
      {selectedDay && (
        <View
          style={{
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.bgApp,
            borderWidth: 1.5,
            borderColor: colors.border,
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: FontSize.sm,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
            }}
          >
            {formatDateShort(selectedDay)}
            {selectedLog
              ? ` · ${selectedLog.completed}/${selectedLog.total} completados`
              : " · Sin datos"}
          </Text>
          {selectedLog?.wasRestDay && (
            <Text
              style={{
                fontSize: FontSize.xs,
                fontWeight: FontWeight.bold,
                color: colors.accent,
                marginTop: 2,
              }}
            >
              Día de descanso
            </Text>
          )}
        </View>
      )}

      {/* Mejor / peor día */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginTop: 4,
        }}
      >
        <TouchableOpacity
          disabled={!onPressDayOfWeek}
          activeOpacity={0.7}
          onPress={() => onPressDayOfWeek?.(stats.bestDay, "best")}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.successLight,
            borderWidth: 1.5,
            borderColor: colors.successBorder,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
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
              MEJOR DÍA
            </Text>
            {onPressDayOfWeek && (
              <Ionicons
                name="chevron-forward"
                size={12}
                color={colors.success}
              />
            )}
          </View>
          <Text
            style={{
              fontSize: FontSize.md,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
              textTransform: "capitalize",
            }}
          >
            {stats.bestDay.name}
          </Text>
          <Text
            style={{
              fontSize: FontSize.xs,
              fontWeight: FontWeight.bold,
              color: colors.success,
              marginTop: 1,
            }}
          >
            {formatPct(stats.bestDay.ratio)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={!onPressDayOfWeek}
          activeOpacity={0.7}
          onPress={() => onPressDayOfWeek?.(stats.worstDay, "worst")}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.dangerLight,
            borderWidth: 1.5,
            borderColor: colors.danger + "40",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: FontSize.xxs,
                fontWeight: FontWeight.black,
                color: colors.danger,
                letterSpacing: 0.5,
              }}
            >
              MÁS FLOJO
            </Text>
            {onPressDayOfWeek && (
              <Ionicons
                name="chevron-forward"
                size={12}
                color={colors.danger}
              />
            )}
          </View>
          <Text
            style={{
              fontSize: FontSize.md,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 2,
              textTransform: "capitalize",
            }}
          >
            {stats.worstDay.name}
          </Text>
          <Text
            style={{
              fontSize: FontSize.xs,
              fontWeight: FontWeight.bold,
              color: colors.danger,
              marginTop: 1,
            }}
          >
            {formatPct(stats.worstDay.ratio)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Hábito más constante / más abandonado */}
      {(showMost || showLeast) && (
        <View style={{ marginTop: 10, gap: 6 }}>
          {showMost && stats.mostConsistent && (
            <TouchableOpacity
              disabled={!onPressHabit}
              onPress={() => onPressHabit?.(stats.mostConsistent!.habit.id)}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                padding: 10,
                borderRadius: 10,
                backgroundColor: colors.primaryLight,
                borderWidth: 1.5,
                borderColor: colors.primary + "40",
              }}
            >
              <Ionicons name="star" size={16} color={colors.primary} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={{
                    fontSize: FontSize.xxs,
                    fontWeight: FontWeight.black,
                    color: colors.primary,
                    letterSpacing: 0.5,
                  }}
                >
                  MÁS CONSTANTE
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: FontSize.md,
                    fontWeight: FontWeight.heavy,
                    color: colors.textPrimary,
                  }}
                >
                  {stats.mostConsistent.habit.title}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: FontSize.sm,
                  fontWeight: FontWeight.heavy,
                  color: colors.primary,
                }}
              >
                {stats.mostConsistent.count}d
              </Text>
            </TouchableOpacity>
          )}
          {showLeast && stats.leastConsistent && (
            <TouchableOpacity
              disabled={!onPressHabit}
              onPress={() => onPressHabit?.(stats.leastConsistent!.habit.id)}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                padding: 10,
                borderRadius: 10,
                backgroundColor: colors.dangerLight,
                borderWidth: 1.5,
                borderColor: colors.danger + "40",
              }}
            >
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={{
                    fontSize: FontSize.xxs,
                    fontWeight: FontWeight.black,
                    color: colors.danger,
                    letterSpacing: 0.5,
                  }}
                >
                  MÁS ABANDONADO
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: FontSize.md,
                    fontWeight: FontWeight.heavy,
                    color: colors.textPrimary,
                  }}
                >
                  {stats.leastConsistent.habit.title}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: FontSize.sm,
                  fontWeight: FontWeight.heavy,
                  color: colors.danger,
                }}
              >
                {stats.leastConsistent.count}d
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};
