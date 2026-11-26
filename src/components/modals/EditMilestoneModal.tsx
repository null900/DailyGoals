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
import { DatePickerField } from "../DatePickerField";
import { UiIcon } from "../UiIcon";

interface EditMilestoneModalProps {
  visible: boolean;
  initialText: string;
  initialDate?: string;
  onClose: () => void;
  onSave: (text: string, targetDate?: string) => void;
}

export const EditMilestoneModal = ({
  visible,
  initialText,
  initialDate,
  onClose,
  onSave,
}: EditMilestoneModalProps) => {
  const { colors } = useTheme();
  const [text, setText] = useState(initialText);
  const [date, setDate] = useState<string | undefined>(initialDate);

  useEffect(() => {
    if (visible) {
      setText(initialText);
      setDate(initialDate);
    }
  }, [visible, initialText, initialDate]);

  const handleSave = () => {
    if (!text.trim()) return;
    onSave(text.trim(), date);
  };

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
                    Meta grande
                  </Text>
                  <Text
                    style={[styles.subtitle, { color: colors.textSecondary }]}
                  >
                    El objetivo que le da sentido al hábito
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.closeBtn, { backgroundColor: colors.bgApp }]}
                >
                  <UiIcon name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                ¿CUÁL ES TU META GRANDE?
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
                value={text}
                onChangeText={setText}
                placeholder="Ej. Tocar Claro de Luna en la boda de mi hermana"
                placeholderTextColor={colors.textSecondary}
                multiline
              />

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                FECHA OBJETIVO (opcional)
              </Text>
              <DatePickerField value={date} onChange={setDate} />

              <TouchableOpacity
                onPress={handleSave}
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: colors.primary,
                    borderBottomColor: colors.primaryDark,
                  },
                ]}
              >
                <Text style={styles.saveText}>Guardar meta</Text>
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
    minHeight: 60,
    textAlignVertical: "top",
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
