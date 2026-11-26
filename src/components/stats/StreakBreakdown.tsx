import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../../constants/theme";
import { useTheme } from "../../hooks/useStyles";
import { lastNDays, todayKey } from "../../services/dateUtils";
import { DayLog } from "../../types";

interface StreakBreakdownProps {
  streak: number;
  bestStreak: number;
  restDayAvailable: boolean;
  lastRestDayDate: string | null;
  history: DayLog[];
}

const DAY_LETTERS = ["D", "L", "M", "M", "J", "V", "S"];

export const StreakBreakdown = ({
  streak,
  bestStreak,
  restDayAvailable,
  lastRestDayDate,
  history,
}: StreakBreakdownProps) => {
  const { colors } = useTheme();
  const byDate = new Map(history.map((h) => [h.date, h]));
  const today = todayKey();
  const last14 = lastNDays(14);

  const restCooldownDays = (() => {
    if (restDayAvailable || !lastRestDayDate) return 0;
    const [y, m, d] = lastRestDayDate.split("-").map(Number);
    const last = new Date(y, m - 1, d);
    const diff = Math.floor(
      (Date.now() - last.getTime()) / (1000 * 60 * 60 * 24),
    );
    return Math.max(0, 7 - diff);
  })();

  const isRecord = streak > 0 && streak >= bestStreak;

  return (
    <View style={{ gap: 12 }}>
      {/* Tarjetas Racha actual vs Mejor racha */}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            backgroundColor: colors.warningLight,
            borderWidth: 1.5,
            borderColor: colors.warning + "40",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Ionicons name="flame" size={14} color={colors.warning} />
            <Text
              style={{
                fontSize: FontSize.xxs,
                fontWeight: FontWeight.black,
                color: colors.warning,
                letterSpacing: 0.5,
              }}
            >
              RACHA ACTUAL
            </Text>
          </View>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 4,
            }}
          >
            {streak} {streak === 1 ? "día" : "días"}
          </Text>
          {isRecord && (
            <Text
              style={{
                fontSize: FontSize.xs,
                fontWeight: FontWeight.bold,
                color: colors.warning,
                marginTop: 2,
              }}
            >
              ¡Estás en tu récord!
            </Text>
          )}
        </View>

        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            backgroundColor: colors.successLight,
            borderWidth: 1.5,
            borderColor: colors.successBorder,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Ionicons name="trophy" size={14} color={colors.success} />
            <Text
              style={{
                fontSize: FontSize.xxs,
                fontWeight: FontWeight.black,
                color: colors.success,
                letterSpacing: 0.5,
              }}
            >
              MEJOR RACHA
            </Text>
          </View>
          <Text
            style={{
              fontSize: FontSize.xl,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
              marginTop: 4,
            }}
          >
            {bestStreak} {bestStreak === 1 ? "día" : "días"}
          </Text>
          {!isRecord && bestStreak > streak && (
            <Text
              style={{
                fontSize: FontSize.xs,
                fontWeight: FontWeight.bold,
                color: colors.textSecondary,
                marginTop: 2,
              }}
            >
              A {bestStreak - streak}{" "}
              {bestStreak - streak === 1 ? "día" : "días"} de igualarla
            </Text>
          )}
        </View>
      </View>

      {/* Estado del día de descanso */}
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
            backgroundColor: colors.accentLight,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Ionicons name="moon" size={18} color={colors.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: FontSize.md,
              fontWeight: FontWeight.heavy,
              color: colors.textPrimary,
            }}
          >
            Escudo de descanso semanal
          </Text>
          <Text
            style={{
              fontSize: FontSize.xs,
              fontWeight: FontWeight.bold,
              color: restDayAvailable ? colors.success : colors.textSecondary,
              marginTop: 2,
            }}
          >
            {restDayAvailable
              ? "Disponible para proteger tu racha hoy"
              : `En recarga · Disponible en ${restCooldownDays} ${restCooldownDays === 1 ? "día" : "días"}`}
          </Text>
        </View>
      </View>

      {/* Últimos 14 días */}
      <View
        style={{
          padding: 12,
          borderRadius: 12,
          backgroundColor: colors.surface,
          borderWidth: 1.5,
          borderColor: colors.border,
        }}
      >
        <Text
          style={{
            fontSize: FontSize.xs,
            fontWeight: FontWeight.black,
            color: colors.textSecondary,
            letterSpacing: 0.5,
            marginBottom: 10,
          }}
        >
          ÚLTIMOS 14 DÍAS
        </Text>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "space-between",
          }}
        >
          {last14.map((iso) => {
            const log = byDate.get(iso);
            const [y, m, d] = iso.split("-").map(Number);
            const dow = new Date(y, m - 1, d).getDay();
            const isToday = iso === today;
            const isRest = log?.wasRestDay === true;
            const isActive = (log?.completed ?? 0) > 0;

            const bg = isRest
              ? colors.accentLight
              : isActive
                ? colors.successLight
                : colors.bgApp;
            const border = isToday
              ? colors.primary
              : isRest
                ? colors.accent
                : isActive
                  ? colors.successBorder
                  : colors.border;

            return (
              <View
                key={iso}
                style={{
                  width: "12%",
                  alignItems: "center",
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: bg,
                  borderWidth: isToday ? 2 : 1.5,
                  borderColor: border,
                }}
              >
                <Text
                  style={{
                    fontSize: FontSize.xxs,
                    fontWeight: FontWeight.black,
                    color: colors.textSecondary,
                  }}
                >
                  {DAY_LETTERS[dow]}
                </Text>
                <Text
                  style={{
                    fontSize: FontSize.xs,
                    fontWeight: FontWeight.heavy,
                    color: colors.textPrimary,
                    marginVertical: 2,
                  }}
                >
                  {d}
                </Text>
                <Ionicons
                  name={isRest ? "moon" : isActive ? "flame" : "remove-outline"}
                  size={12}
                  color={
                    isRest
                      ? colors.accent
                      : isActive
                        ? colors.warning
                        : colors.textSecondary
                  }
                />
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};
