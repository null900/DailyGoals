import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { Habit } from "../types";
import { UiIcon } from "./UiIcon";

interface ResistSectionProps {
  habit: Habit;
}

const formatTimeLeft = (): string => {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight.getTime() - now.getTime();
  const hh = String(Math.floor(diff / 3600000)).padStart(2, "0");
  const mm = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
  const ss = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
};

export const ResistSection = ({ habit }: ResistSectionProps) => {
  const { colors } = useTheme();
  const [timeLeft, setTimeLeft] = useState(formatTimeLeft());

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(formatTimeLeft());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 12,
          borderRadius: 10,
          backgroundColor: colors.bgApp,
          marginTop: 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <UiIcon name="resist" size={16} color={colors.danger} />
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: colors.textSecondary,
            }}
          >
            Resiste hasta medianoche
          </Text>
        </View>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "900",
            color: colors.primary,
            fontVariant: ["tabular-nums"],
          }}
        >
          {timeLeft}
        </Text>
      </View>
      <Text
        style={{
          fontSize: 11,
          color: colors.textSecondary,
          marginTop: 8,
          lineHeight: 15,
        }}
      >
        Al final del día, marca el hábito como completado si has resistido.
      </Text>
    </View>
  );
};
