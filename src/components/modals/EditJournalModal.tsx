import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../hooks/useStyles";
import { UiIcon } from "../UiIcon";

interface EditJournalModalProps {
  visible: boolean;
  initialHint: string;
  onClose: () => void;
  onSave: (hint: string) => void;
}

export const EditJournalModal = ({
  visible,
  initialHint,
  onClose,
  onSave,
}: EditJournalModalProps) => {
  const { colors } = useTheme();
  const [hint, setHint] = useState(initialHint);

  useEffect(() => {
    if (visible) setHint(initialHint);
  }, [visible, initialHint]);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={styles.kav}
          behavior={Platform.OS === "android" ? "height" : "padding"}
        >
          <View
            style={[styles.card, { backgroundColor: colors.surfaceElevated }]}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.header}>
                <View>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>
                    Diario
                  </Text>
                  <Text
                    style={[styles.subtitle, { color: colors.textSecondary }]}
                  >
                    Anota cada día cómo te sientes
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.closeBtn, { backgroundColor: colors.bgApp }]}
                >
                  <UiIcon name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View
                style={{
                  padding: 10,
                  borderRadius: 10,
                  backgroundColor: colors.primaryLight,
                  marginBottom: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <UiIcon name="journal" size={16} color={colors.primary} />
                <Text
                  style={{
                    flex: 1,
                    fontSize: 11,
                    fontWeight: "600",
                    color: colors.primary,
                    lineHeight: 16,
                  }}
                >
                  Anota cada día cómo te sientes y qué has aprendido. Verás
                  patrones.
                </Text>
              </View>

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                ¿QUÉ PREGUNTA QUIERES VER?
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.bgApp,
                    color: colors.textPrimary,
                    borderColor: colors.border,
                  },
                ]}
                value={hint}
                onChangeText={setHint}
                placeholder="¿Qué has aprendido hoy?"
                placeholderTextColor={colors.textSecondary}
              />

              <TouchableOpacity
                onPress={() => hint.trim() && onSave(hint.trim())}
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: colors.primary,
                    borderBottomColor: colors.primaryDark,
                  },
                ]}
              >
                <Text style={styles.saveText}>Activar diario</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.6)",
  },
  kav: {
    flex: 1,
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 30,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: "900" },
  subtitle: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    fontSize: 13,
    fontWeight: "700",
  },
  saveBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
    borderBottomWidth: 3,
  },
  saveText: { color: "#FFF", fontWeight: "900", fontSize: 13 },
});
