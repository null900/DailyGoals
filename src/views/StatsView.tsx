import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Achievement, DayLog } from "../types";
import { AchievementsView } from "./AchievementsView";
import { EmptyStats } from "../components/EmptyStats";
import { Heatmap } from "../components/Heatmap";
import { WeeklyProgressChart } from "../components/WeeklyProgressChart";
import { WeeklyStreak } from "../components/WeeklyStreak";

interface StatsViewProps {
  completedToday: number;
  totalXp: number;
  streak: number;
  bestStreak: number;
  totalHabits: number;
  history: DayLog[];
  achievements: Achievement[];
  onOpenNotifications: () => void;
  onOpenData: () => void;
}

export const StatsView = ({
  completedToday,
  totalXp,
  streak,
  bestStreak,
  totalHabits,
  history,
  achievements,
  onOpenNotifications,
  onOpenData,
}: StatsViewProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const hasData = totalXp > 0 || history.length > 0;

  const statCard = (
    icon: string,
    value: number,
    label: string,
    iconColor: string,
  ) => (
    <View style={[s.card, { width: "48%" }]}>
      <Ionicons name={icon as any} size={24} color={iconColor} />
      <Text style={[s.h2, { fontSize: FontSize.xl, marginVertical: 4 }]}>
        {value}
      </Text>
      <Text style={[s.subtitle, { fontSize: FontSize.sm }]}>{label}</Text>
    </View>
  );

  return (
    <View style={{ marginTop: 10 }}>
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
          <WeeklyStreak history={history} />
          <WeeklyProgressChart history={history} />

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 12,
            }}
          >
            {statCard(
              "checkmark-done-circle",
              completedToday,
              "Completados hoy",
              colors.primary,
            )}
            {statCard("flash", totalXp, "XP Acumulado", colors.accent)}
            {statCard("flame", streak, "Racha actual", colors.accent)}
            {statCard("trophy", bestStreak, "Mejor racha", colors.success)}
            {statCard("list", totalHabits, "Hábitos activos", colors.primary)}
          </View>

          <View style={[s.card, { marginTop: 12 }]}>
            <Heatmap history={history} days={28} />
          </View>

          <AchievementsView unlocked={achievements} />
        </>
      )}
    </View>
  );
};
