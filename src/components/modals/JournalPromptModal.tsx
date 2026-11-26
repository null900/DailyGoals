import { useEffect, useState } from "react";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useStyles, useTheme } from "../../hooks/useStyles";
import { JournalEntry } from "../../types";
import { UiIcon } from "../UiIcon";

interface JournalPromptModalProps {
  visible: boolean;
  habitTitle: string;
  onSave: (text: string, mood?: JournalEntry["mood"]) => void;
  onSkip: () => void;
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

export const JournalPromptModal = ({
  visible,
  habitTitle,
  onSave,
  onSkip,
}: JournalPromptModalProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood | undefined>(undefined);

  useEffect(() => {
    if (visible) {
      setText("");
      setMood(undefined);
    }
  }, [visible]);

  const moodColor = (m: Mood) => {
    if (m === "bad") return colors.danger;
    if (m === "good") return colors.success;
    return colors.warning;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onSkip}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "android" ? "height" : "padding"}
      >
        <View style={s.overlay}>
          <View style={[s.modalCard, { maxHeight: "90%" }]}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
              showsVerticalScrollIndicator={false}
            >
              <View style={s.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={s.modalTitle}>¿Cómo te fue hoy?</Text>
                  <Text style={[s.subtitle, { fontSize: 11, marginTop: 2 }]}>
                    {habitTitle}
                  </Text>
                </View>
                <TouchableOpacity onPress={onSkip} style={s.modalCloseBtn}>
                  <UiIcon name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "900",
                  letterSpacing: 0.5,
                  marginBottom: 6,
                  marginTop: 4,
                  color: colors.textSecondary,
                }}
              >
                ¿CÓMO TE SIENTES?
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginBottom: 12 }}>
                {MOODS.map((m) => {
                  const active = mood === m.key;
                  const color = moodColor(m.key);
                  return (
                    <TouchableOpacity
                      key={m.key}
                      onPress={() => setMood(active ? undefined : m.key)}
                      style={{
                        flex: 1,
                        paddingVertical: 10,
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
                          backgroundColor: active
                            ? color
                            : colors.textSecondary,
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

              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "900",
                  letterSpacing: 0.5,
                  marginBottom: 6,
                  color: colors.textSecondary,
                }}
              >
                NOTA (opcional)
              </Text>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="¿Qué aprendiste? ¿Qué te costó?"
                placeholderTextColor={colors.textSecondary}
                multiline
                style={[s.input, { minHeight: 80, textAlignVertical: "top" }]}
              />

              <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
                <TouchableOpacity
                  onPress={onSkip}
                  style={[s.btnSecondary, { flex: 1, paddingVertical: 12 }]}
                >
                  <Text style={s.btnSecondaryText}>Saltar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onSave(text, mood)}
                  disabled={!text.trim()}
                  style={[
                    s.btnPrimary,
                    { flex: 2, opacity: text.trim() ? 1 : 0.4 },
                  ]}
                >
                  <UiIcon name="check" size={18} color="#FFF" />
                  <Text style={s.btnPrimaryText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
