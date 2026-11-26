import { Text, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { Habit } from "../types";

interface JournalSectionProps {
  habit: Habit;
}

const MOOD_LABEL: Record<"bad" | "ok" | "good", string> = {
  bad: "Mal",
  ok: "Regular",
  good: "Bien",
};

export const JournalSection = ({ habit }: JournalSectionProps) => {
  const { colors } = useTheme();
  const entries = habit.journalEntries ?? [];

  if (entries.length === 0) {
    return (
      <Text
        style={{
          fontSize: 12,
          color: colors.textSecondary,
          textAlign: "center",
          paddingVertical: 12,
          fontStyle: "italic",
        }}
      >
        Aún no hay entradas. Completa el hábito para anotar cómo te fue.
      </Text>
    );
  }

  const moodColor = (m?: "bad" | "ok" | "good") => {
    if (m === "bad") return colors.danger;
    if (m === "good") return colors.success;
    if (m === "ok") return colors.warning;
    return colors.textSecondary;
  };

  return (
    <View style={{ marginTop: 8, gap: 8 }}>
      {entries.slice(0, 8).map((entry, i) => (
        <View
          key={`${entry.date}-${i}`}
          style={{
            paddingLeft: 8,
            borderLeftWidth: 2,
            borderLeftColor: colors.border,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 2,
            }}
          >
            <Text
              style={{
                fontSize: 9,
                fontWeight: "900",
                color: colors.textSecondary,
                letterSpacing: 0.5,
              }}
            >
              {entry.date}
            </Text>
            {entry.mood && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: moodColor(entry.mood),
                  }}
                />
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "800",
                    color: moodColor(entry.mood),
                  }}
                >
                  {MOOD_LABEL[entry.mood]}
                </Text>
              </View>
            )}
          </View>
          <Text
            style={{
              fontSize: 11,
              fontStyle: "italic",
              color: colors.textPrimary,
            }}
          >
            "{entry.text}"
          </Text>
        </View>
      ))}
    </View>
  );
};
