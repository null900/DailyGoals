import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../../constants/theme";
import { useTheme } from "../../hooks/useStyles";
import { todayKey } from "../../services/dateUtils";
import { DayLog } from "../../types";

interface WeekBreakdownProps {
  weekDays: string[]; // 7 fechas YYYY-MM-DD (lunes a domingo)
  history: DayLog[];
}

const DAY_FULL = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

const MONTHS = [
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

const formatShort = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
};

export const WeekBreakdown = ({ weekDays, history }: WeekBreakdownProps) => {
  const { colors } = useTheme();
  const byDate = new Map(history.map((h) => [h.date, h]));
  const today = todayKey();

  return (
    <View style={{ gap: 8 }}>
      {weekDays.map((date, idx) => {
        const log = byDate.get(date);
        const completed = log?.completed ?? 0;
        const total = log?.total ?? 0;
        const ratio = total > 0 ? completed / total : 0;
        const pct = Math.round(ratio * 100);
        const isToday = date === today;
        const isRest = log?.wasRestDay === true;

        const barColor =
          ratio >= 1
            ? colors.success
            : ratio > 0
              ? colors.primary
              : colors.border;

        return (
          <View
            key={date}
            style={{
              padding: 12,
              borderRadius: 12,
              backgroundColor: colors.surface,
              borderWidth: isToday ? 2 : 1.5,
              borderColor: isToday ? colors.primary : colors.border,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 6,
                gap: 8,
              }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={{
                    fontSize: FontSize.md,
                    fontWeight: FontWeight.heavy,
                    color: colors.textPrimary,
                  }}
                  numberOfLines={1}
                >
                  {DAY_FULL[idx]}
                  {isToday && (
                    <Text
                      style={{
                        fontSize: FontSize.xxs,
                        fontWeight: FontWeight.black,
                        color: colors.primary,
                      }}
                    >
                      {"  "}HOY
                    </Text>
                  )}
                </Text>
                <Text
                  style={{
                    fontSize: FontSize.xs,
                    fontWeight: FontWeight.bold,
                    color: colors.textSecondary,
                    marginTop: 1,
                  }}
                >
                  {formatShort(date)}
                  {isRest ? " · Descanso" : ""}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: FontSize.base,
                  fontWeight: FontWeight.heavy,
                  color: colors.textPrimary,
                }}
              >
                {completed}/{total}
              </Text>
            </View>

            <View
              style={{
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.bgApp,
                overflow: "hidden",
                flexDirection: "row",
              }}
            >
              <View
                style={{
                  width: `${Math.max(pct, 0)}%`,
                  backgroundColor: barColor,
                  height: "100%",
                }}
              />
            </View>

            {isRest ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  marginTop: 6,
                }}
              >
                <Ionicons name="moon" size={12} color={colors.accent} />
                <Text
                  style={{
                    fontSize: FontSize.xs,
                    fontWeight: FontWeight.bold,
                    color: colors.accent,
                  }}
                >
                  Día de descanso
                </Text>
              </View>
            ) : (
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.bold,
                  color:
                    ratio >= 1
                      ? colors.success
                      : ratio > 0
                        ? colors.primary
                        : colors.textSecondary,
                  marginTop: 6,
                }}
              >
                {total === 0 ? "Sin datos" : `${pct}% completado`}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
};
