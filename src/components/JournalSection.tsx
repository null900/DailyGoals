import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { Habit, JournalEntry } from "../types";
import { todayKey } from "../services/dateUtils";

interface JournalSectionProps {
  habit: Habit;
  onUpdate: (updated: Habit) => void;
}

type Mood = "bad" | "ok" | "good";

const MOODS: {
  key: Mood;
  label: string;
  color: "danger" | "warning" | "success";
}[] = [
  { key: "bad", label: "Mal", color: "danger" },
  { key: "ok", label: "Regular", color: "warning" },
  { key: "good", label: "Bien", color: "success" },
];

export const JournalSection = ({ habit, onUpdate }: JournalSectionProps) => {
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood | undefined>(undefined);

  const entries = habit.journalEntries ?? [];
  const today = todayKey();
  const hint = habit.journalHint || "¿Qué has aprendido hoy?";

  const handleSave = () => {
    if (!text.trim()) return;
    const newEntry: JournalEntry = {
      date: today,
      mood,
      text: text.trim(),
    };
    onUpdate({
      ...habit,
      journalEntries: [newEntry, ...entries],
    });
    setText("");
    setMood(undefined);
  };

  const moodColor = (m?: Mood) => {
    if (m === "bad") return colors.danger;
    if (m === "good") return colors.success;
    if (m === "ok") return colors.warning;
    return colors.textSecondary;
  };

  return (
    <View>
      {/* Mood selector */}
      <View
        style={{ flexDirection: "row", gap: 6, marginTop: 8, marginBottom: 8 }}
      >
        {MOODS.map((m) => {
          const active = mood === m.key;
          const color = moodColor(m.key);
          return (
            <TouchableOpacity
              key={m.key}
              onPress={() => setMood(active ? undefined : m.key)}
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: active ? color : colors.border,
                backgroundColor: active ? color + "15" : colors.bgApp,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: m.key === "ok" ? 2 : 6,
                  backgroundColor: active ? color : colors.textSecondary,
                }}
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  color: active ? color : colors.textSecondary,
                }}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Input */}
      <View style={{ flexDirection: "row", gap: 6 }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={hint}
          placeholderTextColor={colors.textSecondary}
          multiline
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.bgApp,
            borderWidth: 1.5,
            borderColor: colors.border,
            color: colors.textPrimary,
            fontSize: 12,
            fontWeight: "600",
            minHeight: 42,
            textAlignVertical: "top",
          }}
        />
        <TouchableOpacity
          onPress={handleSave}
          style={{
            paddingHorizontal: 14,
            borderRadius: 10,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "900", color: "#FFF" }}>
            Guardar
          </Text>
        </TouchableOpacity>
      </View>

      {/* Historial */}
      {entries.length > 0 && (
        <View style={{ marginTop: 12, gap: 8 }}>
          {entries.slice(0, 5).map((entry, i) => (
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
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: moodColor(entry.mood),
                    }}
                  />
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
      )}
    </View>
  );
};
