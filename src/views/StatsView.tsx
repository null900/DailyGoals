import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { EmptyStats } from "../components/EmptyStats";
import { Heatmap } from "../components/Heatmap";
import { DayOfWeekBreakdown } from "../components/stats/DayOfWeekBreakdown";
import { HabitsBreakdown } from "../components/stats/HabitsBreakdown";
import { HeatmapDayBreakdown } from "../components/stats/HeatmapDayBreakdown";
import { StreakBreakdown } from "../components/stats/StreakBreakdown";
import { TodayBreakdown } from "../components/stats/TodayBreakdown";
import { WeekBreakdown } from "../components/stats/WeekBreakdown";
import { StatsDetailModal } from "../components/StatsDetailModal";
import { WeeklySummaryCard } from "../components/WeeklySummaryCard";
import { FontSize } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Achievement, DayLog, Habit } from "../types";
import { AchievementsView } from "./AchievementsView";

interface Stats {
  thisWeek: { completed: number; total: number; ratio: number };
  lastWeek: { completed: number; total: number; ratio: number };
  weekDelta: number;
  bestDay: { index: number; name: string; ratio: number };
  worstDay: { index: number; name: string; ratio: number };
  mostConsistent: { habit: any; count: number } | null;
  leastConsistent: { habit: any; count: number } | null;
  thisWeekDays: string[];
  lastWeekDays: string[];
}

type DetailState =
  | { type: "today" }
  | { type: "week" }
  | {
      type: "dayOfWeek";
      dayIndex: number;
      dayName: string;
      ratio: number;
      mode: "best" | "worst";
    }
  | { type: "streak" }
  | { type: "habits" }
  | { type: "heatmapDay"; date: string; log?: DayLog }
  | null;

interface StatsViewProps {
  completedToday: number;
  totalXp: number;
  streak: number;
  bestStreak: number;
  totalHabits: number;
  history: DayLog[];
  achievements: Achievement[];
  stats: Stats;
  habits: Habit[];
  todayHabits: Habit[];
  restDayAvailable?: boolean;
  lastRestDayDate?: string | null;
  onOpenNotifications: () => void;
  onOpenData: () => void;
  onPressHabit?: (habitId: string) => void;
}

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

const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

export const StatsView = ({
  completedToday,
  totalXp,
  streak,
  bestStreak,
  totalHabits,
  history,
  achievements,
  stats,
  habits,
  todayHabits,
  restDayAvailable = true,
  lastRestDayDate = null,
  onOpenNotifications,
  onOpenData,
  onPressHabit,
}: StatsViewProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const hasData = totalXp > 0 || history.length > 0;
  const [selectedHeatmapDay, setSelectedHeatmapDay] = useState<string | null>(
    null,
  );
  const [selectedHeatmapLog, setSelectedHeatmapLog] = useState<
    DayLog | undefined
  >(undefined);
  const [detail, setDetail] = useState<DetailState>(null);

  const handlePressHeatmapDay = (date: string, log?: DayLog) => {
    if (selectedHeatmapDay === date) {
      setSelectedHeatmapDay(null);
      setSelectedHeatmapLog(undefined);
      return;
    }
    setSelectedHeatmapDay(date);
    setSelectedHeatmapLog(log);
  };

  const handleSelectHabitFromModal = (id: string) => {
    setDetail(null);
    onPressHabit?.(id);
  };

  const compactStat = (
    icon: string,
    value: number,
    label: string,
    iconColor: string,
    onPress?: () => void,
  ) => {
    const inner = (
      <>
        <Ionicons name={icon as any} size={18} color={iconColor} />
        <Text
          style={{
            fontSize: FontSize.lg,
            fontWeight: "900",
            color: colors.textPrimary,
            marginTop: 4,
            lineHeight: 22,
          }}
          numberOfLines={1}
        >
          {value}
        </Text>
        <Text
          style={{
            fontSize: FontSize.xxs,
            fontWeight: "800",
            color: colors.textSecondary,
            marginTop: 2,
            letterSpacing: 0.3,
          }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </>
    );

    if (!onPress) {
      return (
        <View
          style={[
            s.card,
            { flex: 1, minWidth: 0, padding: 12, marginBottom: 0 },
          ]}
        >
          {inner}
        </View>
      );
    }

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[
          s.card,
          {
            flex: 1,
            minWidth: 0,
            padding: 12,
            marginBottom: 0,
          },
        ]}
      >
        {inner}
      </TouchableOpacity>
    );
  };

  const modalTitle =
    detail?.type === "today"
      ? "Hábitos de hoy"
      : detail?.type === "week"
        ? "Esta semana"
        : detail?.type === "dayOfWeek"
          ? capitalize(detail.dayName)
          : detail?.type === "streak"
            ? "Tu racha"
            : detail?.type === "habits"
              ? "Tus hábitos"
              : detail?.type === "heatmapDay"
                ? formatDateShort(detail.date)
                : "";

  const modalSubtitle =
    detail?.type === "today"
      ? `${completedToday} de ${todayHabits.length} completados`
      : detail?.type === "week"
        ? `${stats.thisWeek.completed} de ${stats.thisWeek.total} completados (${Math.round(stats.thisWeek.ratio * 100)}%)`
        : detail?.type === "dayOfWeek"
          ? `${detail.mode === "best" ? "Mejor día" : "Día más flojo"} · ${Math.round(detail.ratio * 100)}% promedio`
          : detail?.type === "streak"
            ? `Racha actual: ${streak} ${streak === 1 ? "día" : "días"}`
            : detail?.type === "habits"
              ? `${totalHabits} ${totalHabits === 1 ? "hábito registrado" : "hábitos registrados"}`
              : detail?.type === "heatmapDay"
                ? detail.log
                  ? `${detail.log.completed} de ${detail.log.total} completados`
                  : "Sin registros"
                : undefined;

  return (
    <View style={{ marginTop: 10 }}>
      {/* HEADER */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text style={s.h1}>Estadísticas</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            style={[
              s.btnIcon,
              {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
              },
            ]}
            onPress={onOpenData}
          >
            <Ionicons name="cloud" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              s.btnIcon,
              {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
              },
            ]}
            onPress={onOpenNotifications}
          >
            <Ionicons name="notifications" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {!hasData ? (
        <EmptyStats />
      ) : (
        <>
          {/* STATS COMPACTAS */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
            {compactStat(
              "checkmark-done-circle",
              completedToday,
              "Hoy",
              colors.primary,
              () => setDetail({ type: "today" }),
            )}
            {compactStat("flash", totalXp, "XP total", colors.accent)}
            {compactStat("flame", streak, "Racha", colors.warning, () =>
              setDetail({ type: "streak" }),
            )}
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
            {compactStat(
              "trophy",
              bestStreak,
              "Mejor racha",
              colors.success,
              () => setDetail({ type: "streak" }),
            )}
            {compactStat("list", totalHabits, "Hábitos", colors.primary, () =>
              setDetail({ type: "habits" }),
            )}
          </View>

          {/* BLOQUE A */}
          <WeeklySummaryCard
            stats={stats}
            history={history}
            onPressHabit={onPressHabit}
            onPressSummary={() => setDetail({ type: "week" })}
            onPressDayOfWeek={(day, mode) =>
              setDetail({
                type: "dayOfWeek",
                dayIndex: day.index,
                dayName: day.name,
                ratio: day.ratio,
                mode,
              })
            }
          />

          {/* HEATMAP */}
          <View style={[s.card, { marginBottom: 12 }]}>
            <Heatmap
              history={history}
              days={28}
              onPressDay={handlePressHeatmapDay}
              selectedDate={selectedHeatmapDay ?? undefined}
            />
            {selectedHeatmapDay && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() =>
                  setDetail({
                    type: "heatmapDay",
                    date: selectedHeatmapDay,
                    log: selectedHeatmapLog,
                  })
                }
                style={{
                  marginTop: 12,
                  padding: 10,
                  borderRadius: 10,
                  backgroundColor: colors.bgApp,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: FontSize.sm,
                      fontWeight: "900",
                      color: colors.textPrimary,
                    }}
                  >
                    {formatDateShort(selectedHeatmapDay)}
                    {selectedHeatmapLog
                      ? ` · ${selectedHeatmapLog.completed}/${selectedHeatmapLog.total} completados`
                      : " · Sin datos"}
                  </Text>
                  {selectedHeatmapLog?.wasRestDay ? (
                    <Text
                      style={{
                        fontSize: FontSize.xs,
                        fontWeight: "700",
                        color: colors.accent,
                        marginTop: 2,
                      }}
                    >
                      Día de descanso
                    </Text>
                  ) : (
                    <Text
                      style={{
                        fontSize: FontSize.xs,
                        fontWeight: "700",
                        color: colors.primary,
                        marginTop: 2,
                      }}
                    >
                      Ver desglose del día
                    </Text>
                  )}
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* LOGROS */}
          <AchievementsView unlocked={achievements} />

          {/* MODAL DE DETALLE */}
          <StatsDetailModal
            visible={detail !== null}
            title={modalTitle}
            subtitle={modalSubtitle}
            onClose={() => setDetail(null)}
          >
            {detail?.type === "today" && (
              <TodayBreakdown
                habits={todayHabits}
                onPressHabit={
                  onPressHabit ? handleSelectHabitFromModal : undefined
                }
              />
            )}
            {detail?.type === "week" && (
              <WeekBreakdown weekDays={stats.thisWeekDays} history={history} />
            )}
            {detail?.type === "dayOfWeek" && (
              <DayOfWeekBreakdown
                dayIndex={detail.dayIndex}
                habits={habits}
                history={history}
                mode={detail.mode}
                onPressHabit={
                  onPressHabit ? handleSelectHabitFromModal : undefined
                }
              />
            )}
            {detail?.type === "streak" && (
              <StreakBreakdown
                streak={streak}
                bestStreak={bestStreak}
                restDayAvailable={restDayAvailable}
                lastRestDayDate={lastRestDayDate}
                history={history}
              />
            )}
            {detail?.type === "habits" && (
              <HabitsBreakdown
                habits={habits}
                onPressHabit={
                  onPressHabit ? handleSelectHabitFromModal : undefined
                }
              />
            )}
            {detail?.type === "heatmapDay" && (
              <HeatmapDayBreakdown
                date={detail.date}
                log={detail.log}
                habits={habits}
                onPressHabit={
                  onPressHabit ? handleSelectHabitFromModal : undefined
                }
              />
            )}
          </StatsDetailModal>
        </>
      )}
    </View>
  );
};
